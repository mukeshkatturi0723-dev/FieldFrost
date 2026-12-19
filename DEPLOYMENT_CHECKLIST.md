# FieldFrost 3.0 — Production Deployment Checklist & Architecture Guide

> **Deployment status:** Ready for controlled deployment preparation. **No AWS resources have been created or deployed.**

## 1. Architecture Overview
- **Frontend (`frontend/`):** React 18, Vite 6, Tailwind CSS, AWS Amplify v6, Axios, Recharts, Lucide React (custom state-based navigation including `/admin`).
- **Authentication:** Amazon Cognito User Pool (email sign-in, OTP verification, public SPA app client without secret, `farmers` and `admins` groups, `PostConfirmationFunction` strictly assigns `farmers`).
- **API:** Amazon API Gateway HTTP API with `CognitoJwtAuthorizer` (`GET /health` is public; all other 20 routes require JWT).
- **Compute:** AWS Lambda (Python 3.12) — `backend/lambda/handler.py`.
- **Data:** 5 Amazon DynamoDB tables (`PAY_PER_REQUEST`, SSE enabled, `DeletionPolicy: Retain`, `UpdateReplacePolicy: Retain`), with `ownerId-index` GSIs on private user-owned tables.
- **Weather:** Open-Meteo Forecast & Geocoding APIs (direct from frontend with offline caching; backend also exposes `GET /weather` and `GET /fields/{id}/risk`).

## 2. DynamoDB Tables & GSIs
| Table | Hash Key | GSI | Access Scope |
|---|---|---|---|
| `FieldsTable` | `id` (S) | `ownerId-index` (`ownerId` S) | Private (`ownerId = sub`), optimistic concurrency `version` |
| `FarmersTable` | `id` (S) | `ownerId-index` (`ownerId` S) | Private (`ownerId = sub`), phone masked in all API responses |
| `AlertsTable` | `id` (S) | `ownerId-index` (`ownerId` S) | Private (`ownerId = sub`), idempotent conditional ack |
| `NotificationsTable` | `id` (S) | `ownerId-index` (`ownerId` S) | Private (`ownerId = sub`), idempotent conditional read |
| `CommunityReportsTable` | `id` (S) | None | Shared across authenticated users; `authorId` stripped from responses |

## 3. Complete Backend API Routes (21 Total)
- **Public:** `GET /health`
- **Weather:** `GET /weather?lat=&lon=`
- **Fields:** `GET /fields`, `POST /fields`, `GET /fields/{id}`, `PUT /fields/{id}`, `DELETE /fields/{id}`, `GET /fields/{id}/risk`
- **Farmers (Family Guardian):** `GET /farmers`, `POST /farmers`, `PUT /farmers/{id}`, `DELETE /farmers/{id}`
- **Community Reports:** `GET /community-reports`, `POST /community-reports`
- **Alerts:** `GET /alerts`, `POST /alerts/{id}/ack`
- **Notifications:** `GET /notifications`, `POST /notifications/{id}/read`
- **Admin (`admins` group only):** `GET /admin/overview`, `GET /admin/farmers`, `POST /admin/reports/{id}/status`

## 4. Environment Variables
### Backend (`backend/template.yaml` parameters)
- `EnvironmentName`: `dev` | `staging` | `prod`
- `AllowedOrigin`: exact HTTPS frontend origin (CloudFormation rule **blocks `'*'` when `EnvironmentName=prod`**)
- `PaginationTokenSecret` (`NoEcho: true`): high-entropy HMAC-SHA256 secret (32+ random bytes); never commit to git.

### Frontend (`frontend/.env`)
- Leave `VITE_API_BASE_URL=` empty for **Demo Mode** (`localStorage`).
- For **Live Mode**, set after deployment:
  ```env
  VITE_API_BASE_URL=https://<api-id>.execute-api.ap-south-1.amazonaws.com
  VITE_AWS_REGION=ap-south-1
  VITE_COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX
  VITE_COGNITO_USER_POOL_CLIENT_ID=<spa-client-id>
  ```
- Never store AWS access keys, secrets, or `PaginationTokenSecret` in frontend files.

## 5. Local Development & Validation Commands
```bat
cd C:\Users\mukes\OneDrive\Desktop\PROJECTS\FieldFrost

:: Frontend dev server
cd frontend && npm.cmd run dev

:: Frontend production build
npm.cmd run build

:: Backend syntax & SAM validation (no deploy)
cd ..\backend
"C:\Users\mukes\AppData\Local\Programs\Python\Python312\python.exe" -m py_compile lambda\handler.py
"C:\Program Files\Amazon\AWSSAMCLI\bin\sam.cmd" validate --lint --template-file template.yaml --region ap-south-1
"C:\Program Files\Amazon\AWSSAMCLI\bin\sam.cmd" build --template template.yaml
```

## 6. Controlled AWS Deployment Checklist (Do NOT Run With Root Credentials)
- [ ] **Sign in using AWS IAM Identity Center (SSO)** or a least-privilege deployment IAM role (never use root credentials).
- [ ] Verify active identity before any command:
  ```bat
  aws sts get-caller-identity
  ```
  Confirm the ARN is an IAM Identity Center/SSO role or scoped IAM user — **not** `:root`.
- [ ] Confirm region is `ap-south-1` and no conflicting stack exists.
- [ ] Generate a random 32+ byte `PaginationTokenSecret` and store it in AWS Secrets Manager or SSM Parameter Store SecureString.
- [ ] Set `AllowedOrigin` to the exact production HTTPS frontend origin (no wildcard in `prod`).
- [ ] Run `sam build` and `sam deploy --guided` (only when explicitly approved).
- [ ] Record outputs: `ApiUrl`, `CognitoUserPoolId`, `CognitoUserPoolClientId`, `AwsRegion`.
- [ ] Populate `frontend/.env` and rebuild `frontend/` (`npm.cmd run build`).
- [ ] Smoke-test real Cognito sign-up → OTP → auto-assignment to `farmers` → login → Fields CRUD → Family Guardian CRUD → Alerts ack → Notifications read → Community Reports submit.
- [ ] Manually assign your first administrator to `admins` via AWS Console or authorized IAM admin CLI (`aws cognito-idp admin-add-user-to-group`), then verify `/admin` access.

## 7. Known Limitations
- **Live AWS testing not yet performed:** All validation so far is local (syntax, SAM lint/build, mocked Python security tests, Vite production build).
- **Messaging channels not integrated:** WhatsApp Business API, SMS (TRAI DLT), and automated voice calls are future scope.
- **Automated alert generation not scheduled:** `AlertsTable` stores persistent alerts, but no EventBridge rule generates weather/risk alerts automatically yet.
- **Community photo upload:** Local base64 photos remain Demo Mode only; live mode requires S3 presigned URLs.
- **Nested farms under farmers:** Local-only in Demo Mode; live mode manages plots in `MyFields`.

## 8. Rollback Considerations
- All 5 DynamoDB tables and `FieldFrostUserPool` carry `DeletionPolicy: Retain` and `UpdateReplacePolicy: Retain`, protecting user accounts and farm records during stack rollbacks or updates.
- To roll back application code without touching data, redeploy the previous known-good SAM build artifact.
- To roll back frontend mode immediately, unset `VITE_API_BASE_URL` or deploy the previous `frontend/dist/` bundle.
