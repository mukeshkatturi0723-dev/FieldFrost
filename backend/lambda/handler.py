"""
FieldFrost 3.0 — AWS Lambda Backend (Python 3.12)
Integrates Amazon Cognito JWT Auth + API Gateway HTTP API + Lambda + DynamoDB + Open-Meteo.

Environment variables (configured via AWS SAM backend/template.yaml):
  - FIELDS_TABLE
  - FARMERS_TABLE
  - ALERTS_TABLE
  - REPORTS_TABLE
  - NOTIFICATIONS_TABLE
  - ALLOWED_ORIGIN (default: '*'; disallowed when EnvironmentName=prod)
  - OWNER_INDEX_NAME (default: 'ownerId-index')
  - ADMIN_GROUP_NAME (default: 'admins')
  - FARMER_GROUP_NAME (default: 'farmers')
  - PAGINATION_TOKEN_SECRET (required to issue/verify HMAC-SHA256 pagination tokens)

Security & Privacy Notes:
  - Zero hardcoded AWS credentials or signing secrets.
  - All routes except GET /health require a valid Amazon Cognito JWT verified by
    API Gateway HTTP API's JwtAuthorizer.
  - Lambda extracts verified `sub` and `cognito:groups` from requestContext claims,
    enforces conditional owner-level isolation on private writes/deletes/acks, and
    restricts /admin/* routes to members of ADMIN_GROUP_NAME.
  - Community observations remain shared among authenticated users; internal
    `authorId` values are stripped from API responses.
  - Private farmer phone numbers are always masked/omitted in API responses.
  - Pagination tokens are HMAC-SHA256 signed and bound to user sub, resource,
    scope, and expiry TTL. Legacy unsigned tokens are rejected.
  - Experimental crop-risk indicators include a disclaimer and require explicit
    field coordinates (never silently fall back to default coordinates).
"""

import base64
import binascii
import hashlib
import hmac
import json
import logging
import math
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Attr, Key
from botocore.exceptions import BotoCoreError, ClientError

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")

FIELDS_TABLE = os.environ.get("FIELDS_TABLE", "FieldFrostFields")
FARMERS_TABLE = os.environ.get("FARMERS_TABLE", "FieldFrostFarmers")
ALERTS_TABLE = os.environ.get("ALERTS_TABLE", "FieldFrostAlerts")
REPORTS_TABLE = os.environ.get("REPORTS_TABLE", "FieldFrostCommunityReports")
NOTIFICATIONS_TABLE = os.environ.get("NOTIFICATIONS_TABLE", "FieldFrostNotifications")
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")
OWNER_INDEX_NAME = os.environ.get("OWNER_INDEX_NAME", "ownerId-index")
ADMIN_GROUP_NAME = os.environ.get("ADMIN_GROUP_NAME", "admins")
FARMER_GROUP_NAME = os.environ.get("FARMER_GROUP_NAME", "farmers")
COGNITO_USER_POOL_ID = os.environ.get("COGNITO_USER_POOL_ID", "").strip()
PAGINATION_TOKEN_TTL_SECONDS = 900

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
CROP_COOL_WATCH_C = {"paddy": 16, "maize": 13, "wheat": 8, "chilli": 15}
ALLOWED_UNITS = {"acres", "hectares", "gunta", "bigha"}
ALLOWED_SEVERITIES = {"Low", "Moderate", "High"}
ALLOWED_REPORT_STATUSES = {
    "Community reported",
    "Multiple observations",
    "Requires verification",
    "Reviewed by admin",
}
ALLOWED_RELATIONSHIPS = {
    "Father",
    "Mother",
    "Grandfather",
    "Grandmother",
    "Other family member",
}
ALLOWED_LANGUAGES = {"te", "hi", "ta", "kn", "ml", "en"}
CONTROL_CHARS_RE = re.compile(r"[\x00-\x1f\x7f]")
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,100}$")
PHONE_DIGITS_RE = re.compile(r"\D+")
BASE64URL_RE = re.compile(r"^[A-Za-z0-9_-]+$")
MAX_PAGINATION_TOKEN_LENGTH = 2048

DEFAULT_PAGE_LIMIT = 50
MAX_PAGE_LIMIT = 200
ADMIN_OVERVIEW_CACHE_SECONDS = 30
_admin_overview_cache = {"data": None, "expiresAt": 0, "generatedAt": 0}

RISK_DISCLAIMER = (
    "Experimental weather-based monitoring indicator. Not a scientifically "
    "validated crop-damage prediction or substitute for expert advice."
)


class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
            "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
        },
        "body": json.dumps(body, cls=DecimalEncoder),
    }


def parse_groups(raw_groups):
    """Normalize Cognito `cognito:groups` claim across all common formats."""
    candidates = []
    if not raw_groups:
        return []

    if isinstance(raw_groups, (list, tuple, set)):
        candidates = [str(g).strip() for g in raw_groups]
    elif isinstance(raw_groups, str):
        stripped = raw_groups.strip()
        if not stripped:
            return []
        if stripped.startswith("[") and stripped.endswith("]"):
            try:
                parsed = json.loads(stripped)
            except json.JSONDecodeError:
                parsed = None
            if isinstance(parsed, list):
                candidates = [str(g).strip() for g in parsed]
            else:
                inner = stripped[1:-1].strip()
                if inner:
                    tokens = re.split(r"[\s,]+", inner)
                    candidates = [tok.strip().strip('"').strip("'") for tok in tokens]
        elif "," in stripped:
            candidates = [part.strip().strip('"').strip("'") for part in stripped.split(",")]
        else:
            candidates = [stripped.strip('"').strip("'")]
    else:
        return []

    seen = set()
    result = []
    for item in candidates:
        if item and item not in seen:
            seen.add(item)
            result.append(item)
    return result


def get_auth_context(event):
    """Extract verified JWT claims populated by API Gateway HTTP API authorizer."""
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims")
        or {}
    )
    sub = str(claims.get("sub") or "").strip()
    groups = parse_groups(claims.get("cognito:groups"))
    is_admin = ADMIN_GROUP_NAME in groups
    return {
        "sub": sub or None,
        "email": str(claims.get("email") or "").strip() or None,
        "groups": groups,
        "isAdmin": is_admin,
        "role": "admin" if is_admin else "farmer",
    }


def is_owner_or_admin(item, auth):
    owner_id = item.get("ownerId")
    return bool(auth["isAdmin"] or (owner_id and owner_id == auth["sub"]))


def sanitize_text(value, max_len=120):
    if value is None:
        return ""
    cleaned = CONTROL_CHARS_RE.sub("", str(value))
    cleaned = cleaned.replace("<", "").replace(">", "").strip()
    return cleaned[:max_len]


def sanitize_report_response(item):
    """Strip internal Cognito authorId from community report responses."""
    return {k: v for k, v in item.items() if k != "authorId"}


def sanitize_farmer_response(item):
    """Mask private phone numbers and omit raw phone from farmer responses."""
    safe = {k: v for k, v in item.items() if k != "phone"}
    masked = mask_phone(item.get("phone"))
    if masked:
        safe["phoneMasked"] = masked
    return safe


def normalize_id(raw_id):
    if raw_id is None:
        return None
    decoded = urllib.parse.unquote(str(raw_id)).strip()
    if not SAFE_ID_RE.match(decoded):
        return None
    return decoded


def parse_body(event):
    raw = event.get("body")
    if raw is None or raw == "":
        return {}
    if event.get("isBase64Encoded"):
        try:
            raw = base64.b64decode(raw).decode("utf-8")
        except (ValueError, UnicodeDecodeError):
            return None
    try:
        parsed = json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return None
    if not isinstance(parsed, dict):
        return None
    return parsed


def parse_float(value, field_name, min_val=None, max_val=None):
    if isinstance(value, bool) or value is None or value == "":
        raise ValueError(f"{field_name} must be a valid number.")
    try:
        num = float(value)
    except (ValueError, TypeError):
        raise ValueError(f"{field_name} must be a valid number.")
    if not math.isfinite(num):
        raise ValueError(f"{field_name} must be a finite number.")
    if min_val is not None and num < min_val:
        raise ValueError(f"{field_name} must be >= {min_val}.")
    if max_val is not None and num > max_val:
        raise ValueError(f"{field_name} must be <= {max_val}.")
    return num


def validate_lat_lon(lat_raw, lon_raw):
    lat = parse_float(lat_raw, "latitude", -90.0, 90.0)
    lon = parse_float(lon_raw, "longitude", -180.0, 180.0)
    return lat, lon


def validate_optional_lat_lon(lat_raw, lon_raw):
    """Require both coordinates together, or neither."""
    has_lat = lat_raw is not None and str(lat_raw).strip() != ""
    has_lon = lon_raw is not None and str(lon_raw).strip() != ""
    if has_lat != has_lon:
        raise ValueError("Both latitude and longitude must be provided together.")
    if not has_lat:
        return None, None
    return validate_lat_lon(lat_raw, lon_raw)


def validate_severity(raw_severity):
    if raw_severity is None or str(raw_severity).strip() == "":
        return "Moderate"
    candidate = sanitize_text(raw_severity, 20).capitalize()
    if candidate not in ALLOWED_SEVERITIES:
        raise ValueError("severity must be one of: Low, Moderate, High.")
    return candidate


def mask_phone(raw_phone):
    digits = PHONE_DIGITS_RE.sub("", str(raw_phone or ""))
    if len(digits) < 4:
        return None
    return f"******{digits[-4:]}"


def to_decimal(obj):
    if isinstance(obj, float):
        if not math.isfinite(obj):
            raise ValueError("Numeric values must be finite.")
        return Decimal(str(obj))
    if isinstance(obj, dict):
        return {k: to_decimal(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [to_decimal(v) for v in obj]
    return obj


def parse_limit(raw_limit):
    if raw_limit is None or str(raw_limit).strip() == "":
        return DEFAULT_PAGE_LIMIT
    try:
        limit = int(raw_limit)
    except (ValueError, TypeError):
        raise ValueError("limit must be a positive integer.")
    if limit < 1 or limit > MAX_PAGE_LIMIT:
        raise ValueError(f"limit must be between 1 and {MAX_PAGE_LIMIT}.")
    return limit


def get_pagination_secret():
    secret = os.environ.get("PAGINATION_TOKEN_SECRET", "").strip()
    if not secret:
        raise RuntimeError("Pagination token signing secret is not configured.")
    return secret.encode("utf-8")


def _b64url_encode(data_bytes):
    return base64.urlsafe_b64encode(data_bytes).decode("ascii").rstrip("=")


def _b64url_decode(encoded_str):
    if not isinstance(encoded_str, str) or not encoded_str or not BASE64URL_RE.fullmatch(encoded_str):
        raise ValueError("Invalid pagination token.")
    padding = "=" * (-len(encoded_str) % 4)
    try:
        return base64.urlsafe_b64decode((encoded_str + padding).encode("ascii"))
    except (UnicodeEncodeError, binascii.Error, ValueError):
        raise ValueError("Invalid pagination token.")


def encode_next_token(last_key, user_sub, resource, scope):
    """Issue an HMAC-SHA256-signed pagination token bound to user, resource, scope, and TTL."""
    if not last_key:
        return None
    secret = get_pagination_secret()
    envelope = {
        "key": last_key,
        "sub": user_sub,
        "res": resource,
        "scope": scope,
        "exp": int(time.time()) + PAGINATION_TOKEN_TTL_SECONDS,
    }
    payload_bytes = json.dumps(
        envelope, cls=DecimalEncoder, separators=(",", ":"), sort_keys=True
    ).encode("utf-8")
    payload_b64 = _b64url_encode(payload_bytes)
    sig_bytes = hmac.new(secret, payload_b64.encode("ascii"), hashlib.sha256).digest()
    return f"{payload_b64}.{_b64url_encode(sig_bytes)}"


def decode_next_token(raw_token, user_sub, resource, scope, expected_owner_id=None):
    """Verify HMAC-SHA256 signature, format, expiry, user sub, resource, scope, and ownerId."""
    if not raw_token:
        return None
    if not isinstance(raw_token, str):
        raise ValueError("Invalid pagination token.")
    token_str = raw_token.strip()
    if not token_str:
        return None
    if len(token_str) > MAX_PAGINATION_TOKEN_LENGTH:
        raise ValueError("Pagination token exceeds maximum allowed length.")

    secret = get_pagination_secret()
    parts = token_str.split(".")
    if len(parts) != 2 or not parts[0] or not parts[1]:
        raise ValueError("Invalid pagination token.")

    payload_b64, sig_b64 = parts
    if not BASE64URL_RE.fullmatch(payload_b64) or not BASE64URL_RE.fullmatch(sig_b64):
        raise ValueError("Invalid pagination token.")

    try:
        expected_sig = _b64url_encode(
            hmac.new(secret, payload_b64.encode("ascii"), hashlib.sha256).digest()
        )
    except (UnicodeEncodeError, ValueError):
        raise ValueError("Invalid pagination token.")

    if not hmac.compare_digest(sig_b64, expected_sig):
        raise ValueError("Invalid pagination token.")

    try:
        envelope = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except (ValueError, UnicodeDecodeError, binascii.Error, json.JSONDecodeError):
        raise ValueError("Invalid pagination token.")

    if not isinstance(envelope, dict):
        raise ValueError("Invalid pagination token.")

    exp = envelope.get("exp")
    if not isinstance(exp, int) or isinstance(exp, bool) or exp < int(time.time()):
        raise ValueError("Pagination token has expired.")

    if (
        envelope.get("sub") != user_sub
        or envelope.get("res") != resource
        or envelope.get("scope") != scope
    ):
        raise ValueError("Pagination token does not match current request.")

    key = envelope.get("key")
    if not isinstance(key, dict) or not key:
        raise ValueError("Invalid pagination token.")

    if expected_owner_id is not None and key.get("ownerId") != expected_owner_id:
        raise ValueError("Pagination token does not match current account.")

    return key


def scan_page(table, user_sub, resource, scope, limit=DEFAULT_PAGE_LIMIT, next_token=None):
    """Single-page DynamoDB scan returning items and a signed continuation token."""
    scan_kwargs = {"Limit": limit}
    start_key = decode_next_token(next_token, user_sub=user_sub, resource=resource, scope=scope)
    if start_key:
        scan_kwargs["ExclusiveStartKey"] = start_key
    result = table.scan(**scan_kwargs)
    return {
        "items": result.get("Items", []),
        "nextToken": encode_next_token(
            result.get("LastEvaluatedKey"),
            user_sub=user_sub,
            resource=resource,
            scope=scope,
        ),
    }


def query_by_owner_page(
    table, owner_id, resource, scope="mine", limit=DEFAULT_PAGE_LIMIT, next_token=None
):
    """Paginated GSI query strictly scoped to `ownerId` with signed nextToken."""
    query_kwargs = {
        "IndexName": OWNER_INDEX_NAME,
        "KeyConditionExpression": Key("ownerId").eq(owner_id),
        "Limit": limit,
    }
    start_key = decode_next_token(
        next_token,
        user_sub=owner_id,
        resource=resource,
        scope=scope,
        expected_owner_id=owner_id,
    )
    if start_key:
        query_kwargs["ExclusiveStartKey"] = start_key
    result = table.query(**query_kwargs)
    return {
        "items": result.get("Items", []),
        "nextToken": encode_next_token(
            result.get("LastEvaluatedKey"),
            user_sub=owner_id,
            resource=resource,
            scope=scope,
        ),
    }


def count_table_items(table, filter_expression=None):
    """Count matching items using DynamoDB Select='COUNT' without transferring item payloads."""
    total = 0
    scan_kwargs = {"Select": "COUNT"}
    if filter_expression is not None:
        scan_kwargs["FilterExpression"] = filter_expression
    while True:
        result = table.scan(**scan_kwargs)
        total += int(result.get("Count", 0))
        last_key = result.get("LastEvaluatedKey")
        if not last_key:
            break
        scan_kwargs["ExclusiveStartKey"] = last_key
    return total


def count_confirmed_cognito_users(user_pool_id):
    """Count confirmed Cognito user accounts with full pagination; excludes unconfirmed users."""
    if not user_pool_id:
        raise RuntimeError("COGNITO_USER_POOL_ID is not configured.")
    cognito_client = boto3.client("cognito-idp")
    total = 0
    kwargs = {
        "UserPoolId": user_pool_id,
        "Filter": 'cognito:user_status = "CONFIRMED"',
        "Limit": 60,
    }
    while True:
        result = cognito_client.list_users(**kwargs)
        users = result.get("Users") or []
        total += sum(1 for u in users if u.get("UserStatus") == "CONFIRMED")
        pagination_token = result.get("PaginationToken")
        if not pagination_token:
            break
        kwargs["PaginationToken"] = pagination_token
    return total


def cognito_post_confirmation_handler(event, _context):
    """Assigns every newly confirmed standard user strictly to FARMER_GROUP_NAME."""
    trigger_source = event.get("triggerSource")
    if trigger_source != "PostConfirmation_ConfirmSignUp":
        return event

    user_pool_id = event.get("userPoolId")
    username = event.get("userName")
    if not user_pool_id or not username:
        logger.warning("PostConfirmation event missing userPoolId or userName")
        return event

    cognito_client = boto3.client("cognito-idp")
    try:
        cognito_client.admin_add_user_to_group(
            UserPoolId=user_pool_id,
            Username=username,
            GroupName=FARMER_GROUP_NAME,
        )
        logger.info("Assigned confirmed user %s to group %s", username, FARMER_GROUP_NAME)
    except ClientError:
        logger.exception("Failed to assign confirmed user %s to group %s", username, FARMER_GROUP_NAME)
        raise
    return event


def fetch_open_meteo(lat, lon):
    params = urllib.parse.urlencode(
        {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
            "daily": "temperature_2m_min,temperature_2m_max,precipitation_probability_max,precipitation_sum",
            "timezone": "auto",
            "forecast_days": 7,
        }
    )
    req = urllib.request.Request(
        f"{OPEN_METEO_URL}?{params}",
        headers={"User-Agent": "FieldFrost/3.0"},
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.loads(resp.read().decode("utf-8"))


def evaluate_field_risk(field, weather_data):
    crop_id = sanitize_text(field.get("cropId", "paddy"), 40).lower() or "paddy"
    thr = CROP_COOL_WATCH_C.get(crop_id, 15)
    current = weather_data.get("current") or {}
    daily = weather_data.get("daily") or {}

    mins = [v for v in (daily.get("temperature_2m_min") or []) if isinstance(v, (int, float))]
    rain_probs = [
        v for v in (daily.get("precipitation_probability_max") or []) if isinstance(v, (int, float))
    ]
    humidity_raw = current.get("relative_humidity_2m", 0)
    humidity = humidity_raw if isinstance(humidity_raw, (int, float)) else 0
    current_temp = current.get("temperature_2m", 20)
    min_week = min(mins) if mins else (current_temp if isinstance(current_temp, (int, float)) else 20)
    max_rain = max(rain_probs[:3]) if rain_probs else 0

    score = 15
    reasons = []
    if min_week <= thr - 3:
        score += 30
        reasons.append(
            f"Forecast overnight low {min_week}C is noticeably below {crop_id} watch reference ({thr}C)."
        )
    elif min_week <= thr:
        score += 18
        reasons.append(
            f"Forecast overnight low {min_week}C approaches {crop_id} watch reference ({thr}C)."
        )
    if humidity >= 80:
        score += 20
        reasons.append(f"Relative humidity is elevated ({humidity}%).")
    if max_rain >= 50:
        score += 18
        reasons.append(f"Rain probability reaches {max_rain}% over the next 72 hours.")

    score = min(95, max(10, score))
    level = "elevated" if score >= 60 else "monitor" if score >= 38 else "normal"
    return {
        "fieldId": field.get("id"),
        "cropId": crop_id,
        "status": level,
        "experimentalScore": score,
        "reasons": reasons or ["Forecast conditions appear mild for routine monitoring."],
        "disclaimer": RISK_DISCLAIMER,
        "evaluatedAt": int(time.time()),
    }


def extract_path_id(path_params, path, segment_index=2):
    if path_params.get("id") is not None:
        return normalize_id(path_params.get("id"))
    parts = path.split("/")
    if len(parts) > segment_index:
        return normalize_id(parts[segment_index])
    return None


def _conditional_failure_status(table, item_id, auth, not_found_msg, forbidden_msg):
    """Strongly consistent GetItem to differentiate 404 (missing) from 403 (wrong owner)."""
    current = table.get_item(Key={"id": item_id}, ConsistentRead=True).get("Item")
    if not current:
        return response(404, {"error": not_found_msg}), None
    if not is_owner_or_admin(current, auth):
        return response(403, {"error": forbidden_msg}), None
    return None, current


def lambda_handler(event, _context):
    http = event.get("requestContext", {}).get("http", {})
    method = (http.get("method") or event.get("httpMethod", "GET")).upper()
    raw_path = http.get("path") or event.get("path", "/")
    path = raw_path.rstrip("/") if raw_path and raw_path != "/" else "/"
    path_params = event.get("pathParameters") or {}
    query = event.get("queryStringParameters") or {}

    if method == "OPTIONS":
        return response(200, {"ok": True})

    try:
        # ------------------------------------------------------------------
        # Public Endpoint (health check only)
        # ------------------------------------------------------------------
        if method == "GET" and path == "/health":
            return response(
                200,
                {
                    "status": "ok",
                    "service": "fieldfrost-api",
                    "version": "3.0.0",
                    "timestamp": int(time.time()),
                },
            )

        # ------------------------------------------------------------------
        # Enforce verified Cognito JWT identity on all remaining routes
        # ------------------------------------------------------------------
        auth = get_auth_context(event)
        if not auth["sub"]:
            return response(401, {"error": "Authentication required."})

        # ------------------------------------------------------------------
        # Admin-only endpoints (require `admins` Cognito group)
        # ------------------------------------------------------------------
        if path.startswith("/admin/"):
            if not auth["isAdmin"]:
                return response(403, {"error": "Administrator access required."})

            if path == "/admin/overview" and method == "GET":
                now = int(time.time())
                bypass_cache = str(query.get("refresh", "")).lower() == "true"
                if (
                    not bypass_cache
                    and _admin_overview_cache["data"] is not None
                    and now < _admin_overview_cache["expiresAt"]
                ):
                    return response(
                        200,
                        {
                            "overview": _admin_overview_cache["data"],
                            "cached": True,
                            "generatedAt": _admin_overview_cache["generatedAt"],
                        },
                    )

                overview = {
                    "totalRegisteredAccounts": count_confirmed_cognito_users(COGNITO_USER_POOL_ID),
                    "totalFields": count_table_items(dynamodb.Table(FIELDS_TABLE)),
                    "totalFarmers": count_table_items(dynamodb.Table(FARMERS_TABLE)),
                    "totalAlerts": count_table_items(dynamodb.Table(ALERTS_TABLE)),
                    "unacknowledgedAlerts": count_table_items(
                        dynamodb.Table(ALERTS_TABLE),
                        filter_expression=Attr("acknowledged").eq(False)
                        | Attr("acknowledged").not_exists(),
                    ),
                    "totalCommunityReports": count_table_items(dynamodb.Table(REPORTS_TABLE)),
                    "reportsRequiringVerification": count_table_items(
                        dynamodb.Table(REPORTS_TABLE),
                        filter_expression=Attr("verificationStatus").eq("Requires verification"),
                    ),
                    "totalNotifications": count_table_items(dynamodb.Table(NOTIFICATIONS_TABLE)),
                }
                _admin_overview_cache["data"] = overview
                _admin_overview_cache["generatedAt"] = now
                _admin_overview_cache["expiresAt"] = now + ADMIN_OVERVIEW_CACHE_SECONDS
                return response(
                    200,
                    {
                        "overview": overview,
                        "cached": False,
                        "generatedAt": now,
                    },
                )

            if path == "/admin/farmers" and method == "GET":
                limit = parse_limit(query.get("limit"))
                page = scan_page(
                    dynamodb.Table(FARMERS_TABLE),
                    user_sub=auth["sub"],
                    resource="farmers",
                    scope="admin_all",
                    limit=limit,
                    next_token=query.get("nextToken"),
                )
                safe_items = [sanitize_farmer_response(it) for it in page["items"]]
                return response(
                    200,
                    {"farmers": safe_items, "nextToken": page["nextToken"]},
                )

            if path.startswith("/admin/reports/") and path.endswith("/status") and method == "POST":
                report_id = extract_path_id(path_params, path, segment_index=3)
                if not report_id:
                    return response(400, {"error": "Invalid report id."})
                body = parse_body(event)
                if body is None:
                    return response(400, {"error": "Request body must be valid JSON object."})
                new_status = sanitize_text(body.get("verificationStatus"), 40)
                if new_status not in ALLOWED_REPORT_STATUSES:
                    return response(400, {"error": "Invalid verificationStatus value."})
                table = dynamodb.Table(REPORTS_TABLE)
                try:
                    updated = table.update_item(
                        Key={"id": report_id},
                        UpdateExpression="SET verificationStatus = :s, moderatedBy = :m, moderatedAt = :t",
                        ConditionExpression="attribute_exists(id)",
                        ExpressionAttributeValues={
                            ":s": new_status,
                            ":m": auth["sub"],
                            ":t": int(time.time()),
                        },
                        ReturnValues="ALL_NEW",
                    )
                except ClientError as exc:
                    if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                        return response(404, {"error": "Report not found."})
                    raise
                logger.info("Admin %s updated report %s status to %s", auth["sub"], report_id, new_status)
                return response(
                    200,
                    {"report": sanitize_report_response(updated.get("Attributes", {}))},
                )

            return response(404, {"error": f"Route not found: {method} {path}"})

        # ------------------------------------------------------------------
        # Protected Weather Proxy
        # ------------------------------------------------------------------
        if method == "GET" and path == "/weather":
            lat_raw = query.get("lat")
            lon_raw = query.get("lon")
            if lat_raw is None or lon_raw is None:
                return response(400, {"error": "Query parameters lat and lon are required."})
            lat, lon = validate_lat_lon(lat_raw, lon_raw)
            data = fetch_open_meteo(lat, lon)
            return response(200, {"source": "open-meteo-live", "data": data})

        # ------------------------------------------------------------------
        # /fields CRUD (owner-scoped via GSI Query with signed nextToken)
        # ------------------------------------------------------------------
        if path == "/fields" and method == "GET":
            table = dynamodb.Table(FIELDS_TABLE)
            limit = parse_limit(query.get("limit"))
            next_token = query.get("nextToken")
            if auth["isAdmin"] and query.get("scope") != "mine":
                page = scan_page(
                    table,
                    user_sub=auth["sub"],
                    resource="fields",
                    scope="all",
                    limit=limit,
                    next_token=next_token,
                )
            else:
                page = query_by_owner_page(
                    table,
                    owner_id=auth["sub"],
                    resource="fields",
                    scope="mine",
                    limit=limit,
                    next_token=next_token,
                )
            return response(200, {"fields": page["items"], "nextToken": page["nextToken"]})

        if path == "/fields" and method == "POST":
            body = parse_body(event)
            if body is None:
                return response(400, {"error": "Request body must be valid JSON object."})
            if "id" in body and body["id"] is not None and str(body["id"]).strip() != "":
                return response(
                    400,
                    {"error": "Field id is generated by the server and cannot be provided by the client."},
                )
            name = sanitize_text(body.get("name"), 120)
            if not name:
                return response(400, {"error": "Field name is required."})

            size = parse_float(body.get("size", 1), "size", 0.01, 100000.0)
            lat, lon = validate_optional_lat_lon(body.get("latitude"), body.get("longitude"))
            unit = sanitize_text(body.get("unit", "acres"), 20).lower()
            if unit not in ALLOWED_UNITS:
                unit = "acres"

            field_id = f"fld-{uuid.uuid4().hex[:12]}"
            raw_item = {
                "id": field_id,
                "ownerId": auth["sub"],
                "name": name,
                "cropId": sanitize_text(body.get("cropId", "paddy"), 40).lower() or "paddy",
                "location": sanitize_text(body.get("location", ""), 120),
                "size": size,
                "unit": unit,
                "stage": sanitize_text(body.get("stage", ""), 80),
                "notes": sanitize_text(body.get("notes", ""), 500),
                "version": 1,
                "updatedAt": int(time.time()),
            }
            if lat is not None and lon is not None:
                raw_item["latitude"] = lat
                raw_item["longitude"] = lon

            item = to_decimal(raw_item)
            dynamodb.Table(FIELDS_TABLE).put_item(
                Item=item,
                ConditionExpression="attribute_not_exists(id)",
            )
            return response(201, {"field": item})

        if path.startswith("/fields/") and path.endswith("/risk") and method == "GET":
            field_id = extract_path_id(path_params, path)
            if not field_id:
                return response(400, {"error": "Invalid field id."})
            item = dynamodb.Table(FIELDS_TABLE).get_item(Key={"id": field_id}).get("Item")
            if not item:
                return response(404, {"error": "Field not found."})
            if not is_owner_or_admin(item, auth):
                return response(403, {"error": "You do not have permission to access this field."})
            if item.get("latitude") is None or item.get("longitude") is None:
                return response(
                    400,
                    {
                        "error": (
                            "Field coordinates (latitude and longitude) are required before "
                            "experimental crop risk can be calculated."
                        )
                    },
                )
            lat, lon = validate_lat_lon(float(item["latitude"]), float(item["longitude"]))
            weather_data = fetch_open_meteo(lat, lon)
            risk = evaluate_field_risk(item, weather_data)
            return response(200, {"risk": risk, "weatherSource": "open-meteo-live"})

        if path.startswith("/fields/") and path.count("/") == 2:
            field_id = extract_path_id(path_params, path)
            if not field_id:
                return response(400, {"error": "Invalid field id."})
            table = dynamodb.Table(FIELDS_TABLE)

            if method == "GET":
                item = table.get_item(Key={"id": field_id}).get("Item")
                if not item:
                    return response(404, {"error": "Field not found."})
                if not is_owner_or_admin(item, auth):
                    return response(403, {"error": "You do not have permission to access this field."})
                return response(200, {"field": item})

            if method == "PUT":
                body = parse_body(event)
                if body is None or not body:
                    return response(400, {"error": "Valid non-empty JSON object is required."})
                existing = table.get_item(Key={"id": field_id}, ConsistentRead=True).get("Item")
                if not existing:
                    return response(404, {"error": "Field not found."})
                if not is_owner_or_admin(existing, auth):
                    return response(403, {"error": "You do not have permission to modify this field."})

                updated = dict(existing)
                if "name" in body:
                    new_name = sanitize_text(body["name"], 120)
                    if not new_name:
                        return response(400, {"error": "Field name cannot be empty."})
                    updated["name"] = new_name
                if "cropId" in body:
                    updated["cropId"] = sanitize_text(body["cropId"], 40).lower() or existing.get("cropId", "paddy")
                if "location" in body:
                    updated["location"] = sanitize_text(body["location"], 120)
                if "size" in body:
                    updated["size"] = to_decimal(parse_float(body["size"], "size", 0.01, 100000.0))
                if "unit" in body:
                    unit = sanitize_text(body["unit"], 20).lower()
                    if unit not in ALLOWED_UNITS:
                        return response(400, {"error": "unit must be one of: acres, hectares, gunta, bigha."})
                    updated["unit"] = unit
                if "stage" in body:
                    updated["stage"] = sanitize_text(body["stage"], 80)
                if "notes" in body:
                    updated["notes"] = sanitize_text(body["notes"], 500)

                if "latitude" in body or "longitude" in body:
                    candidate_lat = body["latitude"] if "latitude" in body else existing.get("latitude")
                    candidate_lon = body["longitude"] if "longitude" in body else existing.get("longitude")
                    lat, lon = validate_optional_lat_lon(candidate_lat, candidate_lon)
                    if lat is None and lon is None:
                        updated.pop("latitude", None)
                        updated.pop("longitude", None)
                    else:
                        updated["latitude"] = to_decimal(lat)
                        updated["longitude"] = to_decimal(lon)

                current_version = existing.get("version")
                has_version = (
                    isinstance(current_version, (int, Decimal))
                    and not isinstance(current_version, bool)
                )
                next_version = int(current_version) + 1 if has_version else 1

                updated["id"] = field_id
                updated["ownerId"] = existing.get("ownerId")
                updated["version"] = next_version
                updated["updatedAt"] = int(time.time())

                condition_parts = ["attribute_exists(id)"]
                expr_values = {}
                if not auth["isAdmin"]:
                    condition_parts.append("ownerId = :o")
                    expr_values[":o"] = auth["sub"]
                if has_version:
                    condition_parts.append("version = :v")
                    expr_values[":v"] = current_version
                else:
                    condition_parts.append("attribute_not_exists(version)")

                put_kwargs = {
                    "Item": updated,
                    "ConditionExpression": " AND ".join(condition_parts),
                }
                if expr_values:
                    put_kwargs["ExpressionAttributeValues"] = expr_values

                try:
                    table.put_item(**put_kwargs)
                except ClientError as exc:
                    if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                        err_resp, _ = _conditional_failure_status(
                            table,
                            field_id,
                            auth,
                            "Field not found.",
                            "You do not have permission to modify this field.",
                        )
                        if err_resp:
                            return err_resp
                        return response(
                            409,
                            {"error": "This field was updated concurrently. Please refresh and try again."},
                        )
                    raise
                return response(200, {"field": updated})

            if method == "DELETE":
                del_kwargs = {"Key": {"id": field_id}}
                if auth["isAdmin"]:
                    del_kwargs["ConditionExpression"] = "attribute_exists(id)"
                else:
                    del_kwargs["ConditionExpression"] = "attribute_exists(id) AND ownerId = :o"
                    del_kwargs["ExpressionAttributeValues"] = {":o": auth["sub"]}
                try:
                    table.delete_item(**del_kwargs)
                except ClientError as exc:
                    if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                        err_resp, _ = _conditional_failure_status(
                            table,
                            field_id,
                            auth,
                            "Field not found.",
                            "You do not have permission to delete this field.",
                        )
                        return err_resp
                    raise
                return response(200, {"deleted": field_id})

        # ------------------------------------------------------------------
        # /community-reports (shared among authenticated users; authorId hidden)
        # ------------------------------------------------------------------
        if path == "/community-reports" and method == "GET":
            limit = parse_limit(query.get("limit"))
            page = scan_page(
                dynamodb.Table(REPORTS_TABLE),
                user_sub=auth["sub"],
                resource="community-reports",
                scope="shared",
                limit=limit,
                next_token=query.get("nextToken"),
            )
            safe_reports = [sanitize_report_response(it) for it in page["items"]]
            return response(200, {"reports": safe_reports, "nextToken": page["nextToken"]})

        if path == "/community-reports" and method == "POST":
            body = parse_body(event)
            if body is None:
                return response(400, {"error": "Request body must be valid JSON object."})
            village = sanitize_text(body.get("village"), 120)
            description = sanitize_text(body.get("description"), 800)
            if not village or not description:
                return response(400, {"error": "village and description are required."})
            severity = validate_severity(body.get("severity"))
            report_id = f"CA-{uuid.uuid4().hex[:8].upper()}"
            item = {
                "id": report_id,
                "authorId": auth["sub"],
                "crop": sanitize_text(body.get("crop", "Paddy"), 40) or "Paddy",
                "village": village,
                "mandal": sanitize_text(body.get("mandal", ""), 120),
                "district": sanitize_text(body.get("district", ""), 120),
                "category": sanitize_text(body.get("category", "Other field observation"), 80)
                or "Other field observation",
                "severity": severity,
                "description": description,
                "verificationStatus": "Requires verification" if severity == "High" else "Community reported",
                "confirmations": 1,
                "notObserved": 0,
                "createdAt": int(time.time()),
            }
            dynamodb.Table(REPORTS_TABLE).put_item(
                Item=item,
                ConditionExpression="attribute_not_exists(id)",
            )
            return response(201, {"report": sanitize_report_response(item)})

        # ------------------------------------------------------------------
        # /farmers (Family Guardian — strictly private per ownerId;
        # admins use GET /admin/farmers for masked administrative listing)
        # ------------------------------------------------------------------
        if path == "/farmers" and method == "GET":
            table = dynamodb.Table(FARMERS_TABLE)
            limit = parse_limit(query.get("limit"))
            next_token = query.get("nextToken")
            page = query_by_owner_page(
                table,
                owner_id=auth["sub"],
                resource="farmers",
                scope="mine",
                limit=limit,
                next_token=next_token,
            )
            safe_items = [sanitize_farmer_response(it) for it in page["items"]]
            return response(200, {"farmers": safe_items, "nextToken": page["nextToken"]})

        if path == "/farmers" and method == "POST":
            body = parse_body(event)
            if body is None:
                return response(400, {"error": "Request body must be valid JSON object."})
            full_name = sanitize_text(body.get("fullName"), 120)
            if not full_name or body.get("consentGiven") is not True:
                return response(400, {"error": "fullName and consentGiven=true are required."})

            raw_phone = sanitize_text(body.get("phone", ""), 20)
            if raw_phone:
                digits = PHONE_DIGITS_RE.sub("", raw_phone)
                if len(digits) < 7 or len(digits) > 15:
                    return response(400, {"error": "phone must contain between 7 and 15 digits."})

            relationship = sanitize_text(body.get("relationship", "Father"), 40)
            if relationship not in ALLOWED_RELATIONSHIPS:
                relationship = "Other family member"

            preferred_lang = sanitize_text(body.get("preferredLanguage", "te"), 5).lower()
            if preferred_lang not in ALLOWED_LANGUAGES:
                preferred_lang = "te"

            farmer_id = f"fm-{uuid.uuid4().hex[:12]}"
            item = {
                "id": farmer_id,
                "ownerId": auth["sub"],
                "fullName": full_name,
                "relationship": relationship,
                "phone": raw_phone,
                "village": sanitize_text(body.get("village", ""), 120),
                "mandal": sanitize_text(body.get("mandal", ""), 120),
                "district": sanitize_text(body.get("district", ""), 120),
                "state": sanitize_text(body.get("state", "Andhra Pradesh"), 80) or "Andhra Pradesh",
                "preferredLanguage": preferred_lang,
                "consentGiven": True,
                "createdAt": int(time.time()),
            }
            dynamodb.Table(FARMERS_TABLE).put_item(
                Item=item,
                ConditionExpression="attribute_not_exists(id)",
            )
            return response(201, {"farmer": sanitize_farmer_response(item)})

        if path.startswith("/farmers/") and path.count("/") == 2 and method == "PUT":
            farmer_id = extract_path_id(path_params, path)
            if not farmer_id:
                return response(400, {"error": "Invalid farmer id."})
            body = parse_body(event)
            if body is None or not body:
                return response(400, {"error": "Valid non-empty JSON object is required."})
            table = dynamodb.Table(FARMERS_TABLE)
            existing = table.get_item(Key={"id": farmer_id}, ConsistentRead=True).get("Item")
            if not existing:
                return response(404, {"error": "Farmer record not found."})
            if not is_owner_or_admin(existing, auth):
                return response(403, {"error": "You do not have permission to modify this farmer record."})

            updated = dict(existing)
            if "fullName" in body:
                new_name = sanitize_text(body["fullName"], 120)
                if not new_name:
                    return response(400, {"error": "fullName cannot be empty."})
                updated["fullName"] = new_name
            if "relationship" in body:
                rel = sanitize_text(body["relationship"], 40)
                updated["relationship"] = rel if rel in ALLOWED_RELATIONSHIPS else "Other family member"
            if "phone" in body:
                raw_phone = sanitize_text(body.get("phone", ""), 20)
                if raw_phone:
                    digits = PHONE_DIGITS_RE.sub("", raw_phone)
                    if len(digits) < 7 or len(digits) > 15:
                        return response(400, {"error": "phone must contain between 7 and 15 digits."})
                updated["phone"] = raw_phone
            if "village" in body:
                updated["village"] = sanitize_text(body["village"], 120)
            if "mandal" in body:
                updated["mandal"] = sanitize_text(body["mandal"], 120)
            if "district" in body:
                updated["district"] = sanitize_text(body["district"], 120)
            if "state" in body:
                updated["state"] = sanitize_text(body["state"], 80) or existing.get("state", "Andhra Pradesh")
            if "preferredLanguage" in body:
                lang = sanitize_text(body["preferredLanguage"], 5).lower()
                updated["preferredLanguage"] = lang if lang in ALLOWED_LANGUAGES else existing.get("preferredLanguage", "te")

            updated["id"] = farmer_id
            updated["ownerId"] = existing.get("ownerId")
            updated["updatedAt"] = int(time.time())

            put_kwargs = {"Item": updated}
            if auth["isAdmin"]:
                put_kwargs["ConditionExpression"] = "attribute_exists(id)"
            else:
                put_kwargs["ConditionExpression"] = "attribute_exists(id) AND ownerId = :o"
                put_kwargs["ExpressionAttributeValues"] = {":o": auth["sub"]}
            try:
                table.put_item(**put_kwargs)
            except ClientError as exc:
                if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                    err_resp, _ = _conditional_failure_status(
                        table,
                        farmer_id,
                        auth,
                        "Farmer record not found.",
                        "You do not have permission to modify this farmer record.",
                    )
                    return err_resp
                raise
            return response(200, {"farmer": sanitize_farmer_response(updated)})

        if path.startswith("/farmers/") and path.count("/") == 2 and method == "DELETE":
            farmer_id = extract_path_id(path_params, path)
            if not farmer_id:
                return response(400, {"error": "Invalid farmer id."})
            table = dynamodb.Table(FARMERS_TABLE)
            del_kwargs = {"Key": {"id": farmer_id}}
            if auth["isAdmin"]:
                del_kwargs["ConditionExpression"] = "attribute_exists(id)"
            else:
                del_kwargs["ConditionExpression"] = "attribute_exists(id) AND ownerId = :o"
                del_kwargs["ExpressionAttributeValues"] = {":o": auth["sub"]}
            try:
                table.delete_item(**del_kwargs)
            except ClientError as exc:
                if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                    err_resp, _ = _conditional_failure_status(
                        table,
                        farmer_id,
                        auth,
                        "Farmer record not found.",
                        "You do not have permission to delete this farmer record.",
                    )
                    return err_resp
                raise
            return response(200, {"deleted": farmer_id})

        # ------------------------------------------------------------------
        # /alerts (strictly owner-scoped via GSI Query with signed nextToken)
        # ------------------------------------------------------------------
        if path == "/alerts" and method == "GET":
            table = dynamodb.Table(ALERTS_TABLE)
            limit = parse_limit(query.get("limit"))
            next_token = query.get("nextToken")
            page = query_by_owner_page(
                table,
                owner_id=auth["sub"],
                resource="alerts",
                scope="mine",
                limit=limit,
                next_token=next_token,
            )
            return response(200, {"alerts": page["items"], "nextToken": page["nextToken"]})

        if path.startswith("/alerts/") and path.endswith("/ack") and method == "POST":
            alert_id = extract_path_id(path_params, path)
            if not alert_id:
                return response(400, {"error": "Invalid alert id."})
            table = dynamodb.Table(ALERTS_TABLE)
            ack_at = int(time.time())
            expr_values = {":a": True, ":t": ack_at}
            if auth["isAdmin"]:
                condition = (
                    "attribute_exists(id) AND "
                    "(attribute_not_exists(acknowledged) OR acknowledged <> :a)"
                )
            else:
                condition = (
                    "attribute_exists(id) AND ownerId = :o AND "
                    "(attribute_not_exists(acknowledged) OR acknowledged <> :a)"
                )
                expr_values[":o"] = auth["sub"]
            try:
                table.update_item(
                    Key={"id": alert_id},
                    UpdateExpression="SET acknowledged = :a, ackAt = :t",
                    ConditionExpression=condition,
                    ExpressionAttributeValues=expr_values,
                )
                return response(
                    200,
                    {"acknowledged": alert_id, "alreadyAcknowledged": False, "ackAt": ack_at},
                )
            except ClientError as exc:
                if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                    err_resp, current = _conditional_failure_status(
                        table,
                        alert_id,
                        auth,
                        "Alert not found.",
                        "You do not have permission to acknowledge this alert.",
                    )
                    if err_resp:
                        return err_resp
                    if current and current.get("acknowledged") is True:
                        return response(
                            200,
                            {
                                "acknowledged": alert_id,
                                "alreadyAcknowledged": True,
                                "ackAt": current.get("ackAt"),
                            },
                        )
                    return response(409, {"error": "Alert state changed. Please retry."})
                raise

        # ------------------------------------------------------------------
        # /notifications (strictly owner-scoped via GSI Query with signed nextToken)
        # ------------------------------------------------------------------
        if path == "/notifications" and method == "GET":
            table = dynamodb.Table(NOTIFICATIONS_TABLE)
            limit = parse_limit(query.get("limit"))
            next_token = query.get("nextToken")
            page = query_by_owner_page(
                table,
                owner_id=auth["sub"],
                resource="notifications",
                scope="mine",
                limit=limit,
                next_token=next_token,
            )
            return response(200, {"notifications": page["items"], "nextToken": page["nextToken"]})

        if path.startswith("/notifications/") and path.endswith("/read") and method == "POST":
            notif_id = extract_path_id(path_params, path)
            if not notif_id:
                return response(400, {"error": "Invalid notification id."})
            table = dynamodb.Table(NOTIFICATIONS_TABLE)
            read_at = int(time.time())
            expr_values = {":r": True, ":t": read_at}
            if auth["isAdmin"]:
                condition = (
                    "attribute_exists(id) AND "
                    "(attribute_not_exists(#rd) OR #rd <> :r)"
                )
            else:
                condition = (
                    "attribute_exists(id) AND ownerId = :o AND "
                    "(attribute_not_exists(#rd) OR #rd <> :r)"
                )
                expr_values[":o"] = auth["sub"]
            try:
                table.update_item(
                    Key={"id": notif_id},
                    UpdateExpression="SET #rd = :r, readAt = :t",
                    ConditionExpression=condition,
                    ExpressionAttributeNames={"#rd": "read"},
                    ExpressionAttributeValues=expr_values,
                )
                return response(
                    200,
                    {"id": notif_id, "read": True, "alreadyRead": False, "readAt": read_at},
                )
            except ClientError as exc:
                if exc.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
                    err_resp, current = _conditional_failure_status(
                        table,
                        notif_id,
                        auth,
                        "Notification not found.",
                        "You do not have permission to update this notification.",
                    )
                    if err_resp:
                        return err_resp
                    if current and current.get("read") is True:
                        return response(
                            200,
                            {
                                "id": notif_id,
                                "read": True,
                                "alreadyRead": True,
                                "readAt": current.get("readAt"),
                            },
                        )
                    return response(409, {"error": "Notification state changed. Please retry."})
                raise

        return response(404, {"error": f"Route not found: {method} {path}"})

    except ValueError as exc:
        return response(400, {"error": str(exc)})
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as exc:
        logger.warning("Upstream weather request failed: %s", exc)
        return response(502, {"error": "Upstream weather service is temporarily unavailable."})
    except (ClientError, BotoCoreError):
        logger.exception("DynamoDB or AWS client error")
        return response(500, {"error": "Database service error. Please try again later."})
    except Exception:  # pylint: disable=broad-except
        logger.exception("Unhandled Lambda exception")
        return response(500, {"error": "Internal server error."})
