# FieldFrost 3.0 — AWS Serverless Backend

This backend implements a serverless REST API for FieldFrost using:
- **Amazon API Gateway (HTTP API)**
- **AWS Lambda (Python 3.12)** — `lambda/handler.py`
- **Amazon DynamoDB** (5 pay-per-request tables with server-side encryption enabled):
  - `FieldsTable` (`FIELDS_TABLE`)
  - `FarmersTable` (`FARMERS_TABLE`)
  - `AlertsTable` (`ALERTS_TABLE`)
  - `CommunityReportsTable` (`REPORTS_TABLE`)
  - `NotificationsTable` (`NOTIFICATIONS_TABLE`)

> **Deployment status:** Ready for AWS SAM validation and build. **Not yet deployed** to an AWS account.

## API Endpoints
- `GET /health`
- `GET /weather?lat={lat}&lon={lon}`
- `GET /fields` · `POST /fields`
- `GET /fields/{id}` · `PUT /fields/{id}` · `DELETE /fields/{id}`
- `GET /fields/{id}/risk`
- `GET /community-reports` · `POST /community-reports`
- `GET /farmers` · `POST /farmers` · `PUT /farmers/{id}` · `DELETE /farmers/{id}` (consent required on create; phone masked/omitted in responses)
- `GET /alerts` · `POST /alerts/{id}/ack` (idempotent conditional acknowledgement)
- `GET /notifications` · `POST /notifications/{id}/read` (idempotent conditional read)
- `GET /admin/overview` · `GET /admin/farmers` · `POST /admin/reports/{id}/status` (`admins` group only)

## Environment Variables (Configured via `template.yaml`)
- `FIELDS_TABLE`
- `FARMERS_TABLE`
- `ALERTS_TABLE`
- `REPORTS_TABLE`
- `NOTIFICATIONS_TABLE`
- `ALLOWED_ORIGIN` (default `*` for initial local testing)

## IAM Permissions
`FieldFrostFunction` uses narrowly scoped inline IAM statements per DynamoDB table ARN rather than wildcard or broad admin/crud policies:
- `FieldsTable`: `GetItem`, `PutItem`, `DeleteItem`, `Scan`
- `FarmersTable`: `PutItem`, `Scan`
- `AlertsTable`: `GetItem`, `UpdateItem`, `Scan`
- `CommunityReportsTable`: `PutItem`, `Scan`
- `NotificationsTable`: `Scan`

No AWS credentials are stored in code or frontend files; the Lambda uses its IAM execution role.

## Production Configuration & Security Requirements
1. **CORS (`AllowedOrigin`):** Override `AllowedOrigin` during deployment to your exact frontend origin (e.g., `https://app.example.com`) instead of `*`.
   ```bat
   sam deploy --guided --parameter-overrides AllowedOrigin=https://app.example.com
   ```
2. **Authentication & User Isolation (Required Before Production):**
   - This backend currently has **no authentication or JWT authorizer**.
   - Before production use with real user or farmer data, add an **Amazon Cognito HTTP API JWT Authorizer** (or equivalent) and scope all DynamoDB records (`fields`, `farmers`, `alerts`, `notifications`) by authenticated `ownerId` / tenant key so users cannot read or modify other users' records.
3. **Privacy:** Phone numbers submitted to `POST /farmers` are stored in `FarmersTable` and are masked (`******XXXX`) or omitted from API responses. Do not expose raw phone numbers in public community endpoints.
4. **Messaging Integrations (Not Yet Integrated):** WhatsApp Business API, SMS alerts (TRAI DLT), and automated voice calls are **not** connected to this backend.

## Local Validation & Build (Without Deploying)
```bat
cd backend
sam validate --template template.yaml
sam validate --template template.yaml --lint
sam build --template template.yaml
```

## Deploy with AWS SAM (Only When Approved)
1. Configure AWS CLI credentials locally: `aws configure`
2. Build and deploy:
   ```bat
   cd backend
   sam build
   sam deploy --guided
   ```
3. Copy the output `ApiUrl` into `frontend/.env`:
   ```env
   VITE_API_BASE_URL=https://<api-id>.execute-api.<region>.amazonaws.com
   ```
4. Rebuild or restart the frontend. Leaving `VITE_API_BASE_URL` empty keeps the frontend explicitly in local **Demo Mode** (it will never silently fall back to mock data when live mode is configured).
