# FieldFrost 3.0 — Production Launch Guide (`fieldfrost-prod`)

> **Status:** Local production configuration prepared and validated. **`fieldfrost-prod` has NOT been deployed**, and **`fieldfrost-dev` was NOT modified**.

---

## 1. Production Architecture (Isolated from `fieldfrost-dev`)
Deploying the same [backend/template.yaml](file:///c:/Users/mukes/OneDrive/Desktop/PROJECTS/FieldFrost/backend/template.yaml) with `--stack-name fieldfrost-prod` and `EnvironmentName=prod` creates a **100% isolated** set of AWS resources in `ap-south-1`:
- **Cognito User Pool:** `fieldfrost-prod-users` (email sign-in, OTP verification, 8+ char mixed/symbol policy, `farmers` & `admins` groups, `DeletionPolicy: Retain`).
- **Public SPA Client:** `fieldfrost-prod-spa-client` (no secret, SRP + refresh token flows, token revocation enabled).
- **API Gateway HTTP API:** `CognitoJwtAuthorizer` on 20 protected routes (`GET /health` public), **throttling** (`50` burst / `25` req/s), CloudFormation rule **blocking `AllowedOrigin='*'`** in `prod`.
- **Lambda Functions (Python 3.12):**
  - `FieldFrostFunction` (least-privilege DynamoDB + exact-ARN `cognito-idp:ListUsers`).
  - `PostConfirmationFunction` (exact-ARN `cognito-idp:AdminAddUserToGroup`, assigns `farmers` only).
- **DynamoDB Tables (5 separate `prod` tables):** `FieldsTable`, `FarmersTable`, `AlertsTable`, `CommunityReportsTable`, `NotificationsTable` (`PAY_PER_REQUEST`, SSE enabled, `DeletionPolicy: Retain`, optional `EnableDynamoDbPitr=false` by default so no paid feature turns on without approval).
- **Frontend Hosting:** AWS Amplify Hosting using [amplify.yml](file:///c:/Users/mukes/OneDrive/Desktop/PROJECTS/FieldFrost/amplify.yml) and [frontend/public/_redirects](file:///c:/Users/mukes/OneDrive/Desktop/PROJECTS/FieldFrost/frontend/public/_redirects) (HTTPS + SPA refresh support for `/admin`).

---

## 2. Estimated Monthly Operating Cost in INR (Low-Traffic Student Startup)
Assumes ~50–500 monthly active users, <50,000 API requests/month, <100 MB DynamoDB storage (`ap-south-1`, approximate ₹84/USD):

| Service | Free Tier Allowance | Low-Traffic Estimate (INR/month) |
|---|---|---|
| **Amazon Cognito** | 10,000 MAU free (Essentials/Lite) | **₹0** |
| **API Gateway HTTP API** | 1M requests/month (first 12 mo) | **₹0 – ₹10** |
| **AWS Lambda** | 1M requests & 400k GB-s/month free | **₹0** |
| **DynamoDB (PAY_PER_REQUEST)** | 25 GB storage free | **₹0 – ₹20** |
| **AWS Amplify Hosting** | 5 GB build/host, 15 GB bandwidth (12 mo) | **₹0 – ₹100** |
| **CloudWatch Logs** | 5 GB ingestion/storage free | **₹0** |
| **Custom Domain (optional)** | Route 53 `.com` / `.in` (~₹800–₹1,200/yr) | **₹70 – ₹100** *(amortized)* |
| **Total (without domain)** | | **₹0 – ₹130 / month** |
| **Total (with optional domain)** | | **₹70 – ₹230 / month** |

### Cost-Spike Risks & Safeguards
- **Risk:** Unexpected traffic spike or bot flooding → **Mitigation:** API Gateway `DefaultRouteSettings` throttling (`50` burst / `25` req/s) already configured.
- **Risk:** Unbounded CloudWatch log retention → **Mitigation:** Manually set log retention to `14` or `30` days in CloudWatch Console after deployment (free, avoids auto-creation conflicts).
- **Budget Alert (Recommended):** Create an **AWS Budget** at **\$5/month (~₹420)** with email alerts at 50%, 80%, and 100% forecast.
- **Optional Paid Feature:** `EnableDynamoDbPitr=true` adds point-in-time recovery storage charges (~₹17/GB/month); leave `false` until data volume justifies it.

---

## 3. Domain, HTTPS & Monitoring Checklist
- **Custom Domain:** Not yet purchased or linked. When ready, purchase or bring a domain, connect it in **Amplify Hosting → Domain management** (AWS automatically provisions a free ACM TLS certificate and HTTPS), then set `AllowedOrigin=https://your-domain.com` on `fieldfrost-prod`.
- **Cognito Email Delivery:** Default Cognito email is limited to 50 emails/day (fine for early launch). For higher volume, configure Amazon SES in `ap-south-1` later.
- **Monitoring:** After deploying `fieldfrost-prod`, configure CloudWatch Alarms on `FieldFrostFunction` `Errors > 0` and API Gateway `5XXError > 5` (email via SNS). Never log JWTs, passwords, or `PaginationTokenSecret`.

---

## 4. Backup, Recovery & Rollback Procedures
- All 5 DynamoDB tables and `FieldFrostUserPool` have `DeletionPolicy: Retain` and `UpdateReplacePolicy: Retain` — stack deletion/rollback never wipes user accounts or farm data.
- Enable `EnableDynamoDbPitr=true` later for 35-day continuous backups if needed.
- **Backend rollback:** Redeploy the previous known-good SAM build artifact (or rollback the CloudFormation changeset).
- **Frontend rollback:** In Amplify Hosting, click **Redeploy** on the previous successful build artifact.

---

## 5. Exact Commands for Production Deployment (DO NOT RUN Until Approved)

```powershell
# 1. Verify AWS SSO identity (must NOT be root)
aws sts get-caller-identity --profile AdministratorAccess-463203688204 --region ap-south-1

# 2. Generate a NEW unique 32-byte production signing secret in memory (never print/commit)
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:FF_PROD_PAGINATION_SECRET = [Convert]::ToBase64String($bytes)

# 3. Validate & build backend (do not deploy yet)
cd C:\Users\mukes\OneDrive\Desktop\PROJECTS\FieldFrost\backend
sam validate --lint --template-file template.yaml --region ap-south-1
sam build --template template.yaml

# 4. Create a NON-EXECUTING changeset for fieldfrost-prod (replace with your real HTTPS domain!)
sam deploy --template-file .aws-sam\build\template.yaml --stack-name fieldfrost-prod --region ap-south-1 --profile AdministratorAccess-463203688204 --capabilities CAPABILITY_IAM --resolve-s3 --no-execute-changeset --parameter-overrides "EnvironmentName=prod" "AllowedOrigin=https://YOUR-AMPLIFY-OR-CUSTOM-DOMAIN" "PaginationTokenSecret=$env:FF_PROD_PAGINATION_SECRET" "EnableDynamoDbPitr=false"

# 5. Inspect outputs after executing the approved changeset
aws cloudformation describe-stacks --stack-name fieldfrost-prod --region ap-south-1 --profile AdministratorAccess-463203688204 --query "Stacks[0].Outputs"

# 6. Configure Amplify Hosting env vars from the prod stack outputs:
#    VITE_API_BASE_URL, VITE_AWS_REGION=ap-south-1,
#    VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_USER_POOL_CLIENT_ID
```

*(Note: After deploying `fieldfrost-prod`, assign your initial production admin user manually via `aws cognito-idp admin-add-user-to-group --user-pool-id <PROD_POOL_ID> --username <EMAIL> --group-name admins --region ap-south-1 --profile AdministratorAccess-463203688204`.)*
