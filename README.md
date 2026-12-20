# FieldFrost 3.0 — Agricultural Intelligence & Family Guardian Network

**Protecting Every Field, Connecting Every Family.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-163a2b?style=for-the-badge)](https://fieldfrost.mukeshkatturi0723.workers.dev)
[![GitHub](https://img.shields.io/badge/GitHub-FieldFrost-2f855a?style=for-the-badge&logo=github)](https://github.com/mukeshkatturi0723-dev/FieldFrost)

- **Live App:** https://fieldfrost.mukeshkatturi0723.workers.dev
- **Repository:** https://github.com/mukeshkatturi0723-dev/FieldFrost

---

## Overview

Many smallholder farmers do not own smartphones or struggle with complex weather apps, while family members living away want a reliable way to monitor their parents' fields remotely.

**FieldFrost 3.0** bridges smartphone-owning family members and farmers with a visual-first, multilingual web app backed by a serverless AWS architecture.

## Key Features

- **Amazon Cognito Authentication & RBAC:** Email sign-up, 6-digit OTP verification with resend cooldown, secure SRP sign-in, forgot/reset password, and role-based access (`farmers` and `admins` groups).
- **Family Guardian Network:** Register family farmers with explicit consent, view masked contact details, and manage family farmer records securely (`GET`/`POST`/`PUT`/`DELETE /farmers`).
- **My Fields Management:** Full live CRUD with crop search (24+ Indian crops), optional GPS coordinates, optimistic concurrency (`version` + HTTP `409`), pagination, and experimental weather-based crop-risk checks.
- **Live Weather & Forecasts:** Open-Meteo current conditions, hourly strip, and 7-day forecast with village search and offline caching.
- **Disease Intelligence:** Crop and disease guides (Paddy, Maize, Wheat, Chilli), home/organic care notes, medicine references, and Kisan Helpline (`1800-180-1551`). *(No fake AI diagnosis claimed.)*
- **Alerts, Notifications & Community Reports:** Persistent owner-scoped alerts (`POST /alerts/{id}/ack` idempotent), notifications (`POST /notifications/{id}/read`), and shared community observations (internal `authorId` hidden).
- **Administration Dashboard (`/admin`):** Role-gated overview (`totalRegisteredAccounts` from Cognito vs `totalFarmers` from DynamoDB), masked Family Farmer Records table, and community report moderation.
- **Multilingual Voice & Low-Data UX:** 6 languages (Telugu, Tamil, Hindi, Kannada, Malayalam, English), dark/light theme, Simple Farmer Mode, and responsive mobile bottom navigation.

---

## Architecture

| Layer | Technology |
|---|---|
| **Frontend Hosting** | Cloudflare Workers Static Assets (HTTPS, SPA routing via `frontend/wrangler.jsonc`) |
| **Frontend App** | React 18, Vite 6, Tailwind CSS, AWS Amplify v6, Axios, Recharts, Lucide React |
| **Authentication** | Amazon Cognito User Pool (`farmers` auto-assigned via `PostConfirmationFunction`, `admins` AWS-admin assigned only) |
| **API Layer** | Amazon API Gateway HTTP API (`CognitoJwtAuthorizer`, rate throttling, configurable CORS) |
| **Backend Compute** | AWS Lambda (Python 3.12) — `backend/lambda/handler.py` |
| **Database** | 5 Amazon DynamoDB tables (`PAY_PER_REQUEST`, SSE enabled, `DeletionPolicy: Retain`) + `ownerId-index` GSIs |
| **Weather Data** | Open-Meteo Forecast & Geocoding APIs |

### Security Highlights
- All 20 non-health API routes require a verified Cognito JWT (`GET /health` is public).
- Strict owner-level DynamoDB isolation (`ownerId = JWT sub`) with conditional writes and `ConsistentRead=True` failure checks.
- HMAC-SHA256-signed pagination tokens bound to user `sub`, resource, scope, and 15-minute expiry.
- Farmer phone numbers are masked (`******XXXX`) in all API responses; internal `authorId` is stripped from community report responses.
- Least-privilege IAM policies scoped to exact DynamoDB table/index ARNs and the exact Cognito User Pool ARN.
- Zero AWS credentials or signing secrets stored in frontend code or committed to Git.

---

## API Routes (21 Total)

| Category | Endpoints |
|---|---|
| **Public** | `GET /health` |
| **Weather** | `GET /weather?lat={lat}&lon={lon}` |
| **Fields** | `GET /fields` · `POST /fields` · `GET /fields/{id}` · `PUT /fields/{id}` · `DELETE /fields/{id}` · `GET /fields/{id}/risk` |
| **Family Guardian** | `GET /farmers` · `POST /farmers` · `PUT /farmers/{id}` · `DELETE /farmers/{id}` |
| **Community Reports** | `GET /community-reports` · `POST /community-reports` |
| **Alerts** | `GET /alerts` · `POST /alerts/{id}/ack` |
| **Notifications** | `GET /notifications` · `POST /notifications/{id}/read` |
| **Admin (`admins` only)** | `GET /admin/overview` · `GET /admin/farmers` · `POST /admin/reports/{id}/status` |

---

## Local Development

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
cd frontend
npm run build
```

### Environment Variables (`frontend/.env.local`)
Leave `VITE_API_BASE_URL` empty to run in **Demo Mode** (`localStorage`), or configure your deployed stack outputs for **Live Mode**:

```env
VITE_API_BASE_URL=https://<api-id>.execute-api.ap-south-1.amazonaws.com
VITE_AWS_REGION=ap-south-1
VITE_COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX
VITE_COGNITO_USER_POOL_CLIENT_ID=<spa-client-id>
```

---

## Backend Validation & Tests

```bash
python -m py_compile backend/lambda/handler.py
python -m unittest backend/tests/test_handler.py -v
cd backend
sam validate --lint --template-file template.yaml --region ap-south-1
sam build --template template.yaml
```

For full deployment instructions and cost notes, see [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) and [PRODUCTION_LAUNCH_GUIDE.md](PRODUCTION_LAUNCH_GUIDE.md).

---

## Future Scope (Not Yet Integrated)
- **WhatsApp Business API**, **SMS Alerts (TRAI DLT)**, and **Automated Voice Calls**
- **Scheduled EventBridge weather/risk alert generation**
- **S3 presigned URL photo uploads** for community reports
- **Validated AI crop disease diagnosis model**
- **Custom domain + separate `fieldfrost-prod` stack**
