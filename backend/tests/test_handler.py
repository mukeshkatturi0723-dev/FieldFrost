"""
Automated local unit & security tests for FieldFrost 3.0 Lambda backend.
Uses unittest + mocks so no live AWS resources or data are ever touched.

Run with:
    python -m unittest backend/tests/test_handler.py -v
"""

import base64
import json
import os
import re
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import MagicMock

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "backend" / "lambda"))

# Mock boto3 and botocore before importing handler
mock_boto3 = MagicMock()
mock_table = MagicMock()
mock_table.name = "MockTable"
mock_cognito = MagicMock()
mock_boto3.resource.return_value.Table.return_value = mock_table
mock_boto3.client.return_value = mock_cognito
sys.modules["boto3"] = mock_boto3

boto3_dyn = types.ModuleType("boto3.dynamodb")
boto3_cond = types.ModuleType("boto3.dynamodb.conditions")


class _Expr:
    def __init__(self, data):
        self.data = data

    def __or__(self, other):
        return _Expr(("or", self.data, other.data))


class _Attr:
    def __init__(self, name):
        self.name = name

    def eq(self, value):
        return _Expr(("eq", self.name, value))

    def not_exists(self):
        return _Expr(("not_exists", self.name))


class _Key:
    def __init__(self, name):
        self.name = name

    def eq(self, value):
        return _Expr(("eq", self.name, value))


boto3_cond.Attr = _Attr
boto3_cond.Key = _Key
sys.modules["boto3.dynamodb"] = boto3_dyn
sys.modules["boto3.dynamodb.conditions"] = boto3_cond


class _ClientError(Exception):
    def __init__(self, error_response, operation_name):
        super().__init__(str(error_response))
        self.response = error_response
        self.operation_name = operation_name


botocore_mod = types.ModuleType("botocore")
botocore_exc = types.ModuleType("botocore.exceptions")
botocore_exc.BotoCoreError = Exception
botocore_exc.ClientError = _ClientError
sys.modules["botocore"] = botocore_mod
sys.modules["botocore.exceptions"] = botocore_exc

os.environ["PAGINATION_TOKEN_SECRET"] = "local-unit-test-hmac-secret-do-not-use-in-prod"
os.environ["COGNITO_USER_POOL_ID"] = "ap-south-1_TESTPOOL"

import handler  # noqa: E402

FARMER_A = {"sub": "user-a", "email": "a@example.com", "cognito:groups": ["farmers"]}
FARMER_B = {"sub": "user-b", "email": "b@example.com", "cognito:groups": "farmers"}
ADMIN = {"sub": "admin-1", "email": "admin@example.com", "cognito:groups": '["admins","farmers"]'}
COND_FAIL = _ClientError({"Error": {"Code": "ConditionalCheckFailedException"}}, "Write")


def invoke(method, path, body=None, query=None, claims=None):
    rc = {"http": {"method": method, "path": path}}
    if claims is not None:
        rc["authorizer"] = {"jwt": {"claims": claims}}
    event = {
        "requestContext": rc,
        "queryStringParameters": query or {},
        "pathParameters": {},
        "body": json.dumps(body) if isinstance(body, dict) else body,
    }
    res = handler.lambda_handler(event, None)
    return res["statusCode"], json.loads(res["body"])


class TestFieldFrostBackend(unittest.TestCase):
    def setUp(self):
        mock_table.reset_mock()
        mock_cognito.reset_mock()
        mock_table.get_item.side_effect = None
        mock_table.put_item.side_effect = None
        mock_table.update_item.side_effect = None
        mock_table.delete_item.side_effect = None
        mock_table.query.side_effect = None
        mock_table.scan.side_effect = None
        mock_cognito.list_users.side_effect = None
        handler._admin_overview_cache.update({"data": None, "expiresAt": 0, "generatedAt": 0})
        os.environ["PAGINATION_TOKEN_SECRET"] = "local-unit-test-hmac-secret-do-not-use-in-prod"
        handler.COGNITO_USER_POOL_ID = "ap-south-1_TESTPOOL"

    def test_template_routes_and_prod_guardrails(self):
        tmpl = (REPO_ROOT / "backend" / "template.yaml").read_text(encoding="utf-8")
        inline = re.findall(r"Path:\s*['\"]?([^\s,'\"]+)['\"]?,\s*Method:\s*([A-Z]+)", tmpl)
        multi = re.findall(r"Path:\s*([^\r\n]+)\r?\n\s+Method:\s*([A-Z]+)", tmpl)
        routes = {(m.strip(), p.strip().strip("'\"")) for p, m in inline + multi}
        self.assertEqual(len(routes), 21)
        self.assertIn("DisallowWildcardCorsInProd", tmpl)
        self.assertIn("ThrottlingBurstLimit: 50", tmpl)
        self.assertNotIn("userpool/*", tmpl)

    def test_health_public_and_protected_require_jwt(self):
        code, data = invoke("GET", "/health")
        self.assertEqual(code, 200)
        self.assertEqual(data["status"], "ok")
        for method, path in [
            ("GET", "/fields"),
            ("GET", "/farmers"),
            ("GET", "/alerts"),
            ("GET", "/notifications"),
            ("GET", "/community-reports"),
            ("GET", "/admin/overview"),
        ]:
            self.assertEqual(invoke(method, path)[0], 401)

    def test_cognito_group_parsing(self):
        self.assertEqual(handler.parse_groups(["admins", "farmers"]), ["admins", "farmers"])
        self.assertEqual(handler.parse_groups('["admins","farmers"]'), ["admins", "farmers"])
        self.assertEqual(handler.parse_groups("[admins farmers]"), ["admins", "farmers"])
        self.assertEqual(handler.parse_groups("admins, farmers"), ["admins", "farmers"])
        self.assertEqual(handler.parse_groups("admins"), ["admins"])
        self.assertEqual(handler.parse_groups(None), [])

    def test_post_confirmation_assigns_farmers_only(self):
        ev = {
            "triggerSource": "PostConfirmation_ConfirmSignUp",
            "userPoolId": "ap-south-1_TEST",
            "userName": "new-user-1",
            "request": {"userAttributes": {"custom:role": "admins"}},
        }
        handler.cognito_post_confirmation_handler(ev, None)
        mock_cognito.admin_add_user_to_group.assert_called_once_with(
            UserPoolId="ap-south-1_TEST",
            Username="new-user-1",
            GroupName="farmers",
        )

    def test_fields_crud_occ_and_coords(self):
        self.assertEqual(
            invoke("POST", "/fields", {"id": "client-id", "name": "Bad"}, claims=FARMER_A)[0],
            400,
        )
        code, data = invoke("POST", "/fields", {"name": "North Plot", "size": 2.5}, claims=FARMER_A)
        self.assertEqual(code, 201)
        self.assertEqual(data["field"]["version"], 1)
        self.assertNotIn("latitude", data["field"])
        self.assertNotIn("longitude", data["field"])

        mock_table.get_item.return_value = {
            "Item": {"id": "fld-1", "ownerId": "user-a", "name": "North", "version": 2}
        }
        self.assertEqual(invoke("GET", "/fields/fld-1/risk", claims=FARMER_A)[0], 400)
        self.assertEqual(invoke("PUT", "/fields/fld-1", {"latitude": 17.5}, claims=FARMER_A)[0], 400)
        self.assertEqual(invoke("PUT", "/fields/fld-1", {"name": "Hijack"}, claims=FARMER_B)[0], 403)

        mock_table.put_item.side_effect = COND_FAIL
        self.assertEqual(invoke("PUT", "/fields/fld-1", {"name": "Stale"}, claims=FARMER_A)[0], 409)

    def test_farmers_crud_privacy_and_ownership(self):
        self.assertEqual(invoke("POST", "/farmers", {"fullName": "Ramesh", "consentGiven": False}, claims=FARMER_A)[0], 400)
        code, data = invoke(
            "POST",
            "/farmers",
            {"fullName": "Ramesh", "phone": "+919876543210", "consentGiven": True},
            claims=FARMER_A,
        )
        self.assertEqual(code, 201)
        self.assertNotIn("phone", data["farmer"])
        self.assertEqual(data["farmer"]["phoneMasked"], "******3210")

        mock_table.get_item.return_value = {
            "Item": {"id": "fm-1", "ownerId": "user-a", "fullName": "Ramesh", "phone": "9876543210"}
        }
        self.assertEqual(invoke("PUT", "/farmers/fm-1", {"fullName": "X"}, claims=FARMER_B)[0], 403)
        mock_table.delete_item.side_effect = COND_FAIL
        self.assertEqual(invoke("DELETE", "/farmers/fm-1", claims=FARMER_B)[0], 403)

    def test_community_reports_hide_author_id(self):
        mock_table.scan.return_value = {
            "Items": [{"id": "CA-1", "authorId": "secret-sub", "village": "V"}]
        }
        code, data = invoke("GET", "/community-reports", claims=FARMER_B)
        self.assertEqual(code, 200)
        self.assertNotIn("authorId", data["reports"][0])

    def test_alerts_and_notifications_idempotent(self):
        mock_table.update_item.side_effect = COND_FAIL
        mock_table.get_item.return_value = {
            "Item": {"id": "al-1", "ownerId": "user-a", "acknowledged": True, "ackAt": 1700000000}
        }
        code, data = invoke("POST", "/alerts/al-1/ack", claims=FARMER_A)
        self.assertEqual(code, 200)
        self.assertTrue(data["alreadyAcknowledged"])
        self.assertEqual(data["ackAt"], 1700000000)

        mock_table.get_item.return_value = {
            "Item": {"id": "n-1", "ownerId": "user-a", "read": True, "readAt": 1700000000}
        }
        code, data = invoke("POST", "/notifications/n-1/read", claims=FARMER_A)
        self.assertEqual(code, 200)
        self.assertTrue(data["alreadyRead"])

    def test_admin_overview_and_rbac(self):
        self.assertEqual(invoke("GET", "/admin/overview", claims=FARMER_A)[0], 403)
        mock_cognito.list_users.side_effect = [
            {"Users": [{"UserStatus": "CONFIRMED"}, {"UserStatus": "UNCONFIRMED"}], "PaginationToken": "p2"},
            {"Users": [{"UserStatus": "CONFIRMED"}]},
        ]
        mock_table.scan.return_value = {"Count": 3}
        code, data = invoke("GET", "/admin/overview", query={"refresh": "true"}, claims=ADMIN)
        self.assertEqual(code, 200)
        self.assertEqual(data["overview"]["totalRegisteredAccounts"], 2)
        self.assertEqual(data["overview"]["totalFarmers"], 3)

    def test_pagination_token_hardening(self):
        tok = handler.encode_next_token({"id": "1", "ownerId": "user-a"}, "user-a", "fields", "mine")
        self.assertEqual(invoke("GET", "/fields", query={"nextToken": tok}, claims=FARMER_B)[0], 400)
        self.assertEqual(invoke("GET", "/farmers", query={"nextToken": tok}, claims=FARMER_A)[0], 400)
        unsigned = base64.urlsafe_b64encode(b'{"id":"1"}').decode().rstrip("=")
        for bad in ["a" * 3000, "no-dot", "a.b.c", "héllo.wörld", unsigned]:
            self.assertEqual(invoke("GET", "/fields", query={"nextToken": bad}, claims=FARMER_A)[0], 400)


if __name__ == "__main__":
    unittest.main()
