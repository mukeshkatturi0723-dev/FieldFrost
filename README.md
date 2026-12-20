# FieldFrost 3.0 — All-Season Agricultural Intelligence & Family Guardian Network

**Smarter Crop Decisions for Every Season. Protecting Every Field, Connecting Every Family.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-163a2b?style=for-the-badge)](https://fieldfrost.mukeshkatturi0723.workers.dev)
[![GitHub](https://img.shields.io/badge/GitHub-FieldFrost-2f855a?style=for-the-badge&logo=github)](https://github.com/mukeshkatturi0723-dev/FieldFrost)
[![Portfolio](https://img.shields.io/badge/Portfolio-Mukesh%20Katturi-0f291e?style=for-the-badge)](https://portfolio-mukeshkatturi-70.vercel.app/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/mukesh-katturi-043941253)

- **Live App:** https://fieldfrost.mukeshkatturi0723.workers.dev
- **Repository:** https://github.com/mukeshkatturi0723-dev/FieldFrost
- **Portfolio:** https://portfolio-mukeshkatturi-70.vercel.app/

<p align="center">
  <img src="fieldfrost-qr.png" alt="Scan QR Code to Open and Install FieldFrost" width="240" />
  <br />
  <sub><em>Scan to open &amp; install FieldFrost on Android, iPhone, or PC</em></sub>
</p>

---

## Overview

Smallholder farmers often face fragmented weather apps, language barriers, and uncertainty around crop diseases and daily mandi prices, while family members living away want a simple way to monitor their parents' fields remotely.

**FieldFrost 3.0** is a visual-first, voice-enabled, installable **Progressive Web App (PWA)** built on a **serverless AWS backend** and deployed on **Cloudflare Workers**. It supports **6 Indian languages** and operates year-round across cereals, pulses, oilseeds, cash crops, spices, fruits, vegetables, and plantation crops — including **Oil Palm (Palm Oil)** and **Lemon**.

---

## Key Features

### Farmer Experience
- **Clean All-Season Home Dashboard:** Leads directly with live climate conditions and your added fields, followed by the Daily Morning Briefing, irrigation/risk timeline, field-first disease care, location-aware crop suggestions, compact Family Guardian card, and the Soil & Multi-Crop Starter Advisor.
- **Daily Morning Briefing (6 Languages + Speaker & Call Preview):** Delivers a structured spoken briefing in **English, Telugu, Hindi, Tamil, Kannada, and Malayalam** — greeting, added field crop rates (`₹/kg`), selling hints (*wait for tomorrow* / *don't wait*), danger alerts, and compact climate/humidity — with one-tap **Listen**, **Call Preview**, **WhatsApp**, **Email**, and **SMS** share.
- **Nearest Major Market Prices (`₹/kg`) & Kg Calculator:**
  - Pins big, detailed rate cards for **your added field crops** at major regional markets (e.g., **Eluru Lemon Market**, **Pedavegi / West Godavari Oil Palm Yard**, **Guntur Mirchi Yard**, **Nuzvid Mango Market**, **Ravulapalem Banana Market**).
  - Shows **today's estimated rate**, **previous rate**, **tomorrow's predicted rate** with range & confidence, and a **7-day trend chart**.
  - Includes a **floating corner Kg Calculator** plus built-in calculators inside every **Explore** modal, and one-tap **WhatsApp / SMS / Copy** daily price sharing for your added fields only. *(Rates & predictions are indicative regional benchmarks, not a live Agmarknet feed.)*
- **Field-First Disease & Care Intelligence:** Highlights **your added field crops first** (with **Explore More Crops** below) and includes real crop/disease photography for **Oil Palm, Lemon, Cotton, Tomato, Mango, Banana, Paddy, Maize, Wheat, and Chilli**, bilingual (EN/TE) symptom & organic care guidance, Kisan Helpline (`1800-180-1551`), and side-by-side leaf photo comparison. *(No fake AI diagnosis claimed.)*
- **75+ Indian Crops & Location-Aware Suggestions:** Comprehensive catalog searchable by crop or group (including **Oil Palm (Palm Oil)**, citrus fruits, pulses, spices, and vegetables) with state- and weather-aware suitability suggestions.
- **Location, Soil Type & Multi-Crop Starter Advisor:** Select from 7 Indian soil types and compare multiple candidate crops side-by-side for regional suitability, season, water need, duration, advantages, and risks.
- **Installable PWA & 3× Daily Sound Notifications:** Real `manifest.json` + custom PNG icons (`192×192`, `512×512`, `apple-touch-icon`) enable native **Install** on Android/Edge/Chrome/PC and **Add to Home Screen** on iPhone Safari. Once installed with fields added, fires an automatic first notification with sound and runs **3× daily updates (7:00 AM, 1:00 PM, 6:00 PM)** with a Web Audio chime, **Settings** schedule tracker, and **Test Sound Alert** button.
- **Built-in App Tutorial (`!`):** Step-by-step guide modal accessible beside the Alerts bell icon and on the Login page.
- **Live Weather & Forecasts:** Open-Meteo current conditions, hourly strip, and 7-day forecast with village search, network-first SW updates, and offline caching.
- **Family Guardian Network:** Register family farmers with explicit consent, view masked contact details, and manage family farmer records securely (`GET`/`POST`/`PUT`/`DELETE /farmers`).
- **Alerts, Notifications & Community Reports:** Persistent owner-scoped alerts (`POST /alerts/{id}/ack` idempotent) under the header **Bell** icon, notifications (`POST /notifications/{id}/read`), and shared community observations (`authorId` stripped).
- **Accessible UX:** 6 Indian languages, light/dark themes, Simple Farmer Mode, Low-Data Mode, voice speed control, and responsive mobile bottom navigation.

### Security, Auth & Admin
- **Amazon Cognito Authentication & RBAC:** Email sign-up, 6-digit OTP verification with resend cooldown, secure SRP sign-in, forgot/reset password, and role-based access (`farmers` auto-assigned on post-confirmation, `admins` AWS-admin assigned only).
- **Administration Dashboard (`/admin`):** Role-gated overview separating `totalRegisteredAccounts` (paginated Cognito `ListUsers`, `CONFIRMED` only) from `totalFarmers` (DynamoDB Family Guardian records), masked farmer table, and community report moderation.

---

## Architecture

| Layer | Technology |
|---|---|
| **Frontend Hosting** | Cloudflare Workers Static Assets (HTTPS, SPA routing via `frontend/wrangler.jsonc`) |
| **Frontend App** | React 18, Vite 6, Tailwind CSS, PWA (`manifest.json` + `sw.js`), AWS Amplify v6, Axios, Recharts, Lucide React |
| **Authentication** | Amazon Cognito User Pool (`farmers` via `PostConfirmationFunction`, `admins` AWS-admin assigned only) |
| **API Layer** | Amazon API Gateway HTTP API (`CognitoJwtAuthorizer`, rate throttling, configurable CORS) |
| **Backend Compute** | AWS Lambda (Python 3.12) — `backend/lambda/handler.py` |
| **Database** | 5 Amazon DynamoDB tables (`PAY_PER_REQUEST`, SSE enabled, `DeletionPolicy: Retain`) + `ownerId-index` GSIs |
| **Weather Data** | Open-Meteo Forecast & Geocoding APIs |

### Security Highlights
- All 20 non-health API routes require a verified Cognito JWT (`GET /health` is public).
- Strict owner-level DynamoDB isolation (`ownerId = JWT sub`) with conditional writes, optimistic concurrency (`version` + HTTP `409`), and `ConsistentRead=True` failure checks.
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

## Current Limitations & Roadmap
- **Server-side Web Push (VAPID + EventBridge):** Needed for background delivery of the 3× daily notifications when the app is fully closed. *(Currently fires on open, resume, and foreground interval.)*
- **Live Agmarknet / eNAM API:** Replace regional indicative price benchmarks with live mandi auction feeds.
- **Automated Messaging & Voice Calls:** WhatsApp Business API, TRAI DLT SMS, and automated morning cellular calls (currently one-tap manual share & in-app voice Call Preview).
- **Automated Daily Email Digests:** Scheduled EventBridge Lambda via Amazon SES (Cognito verification/reset emails are already live).
- **S3 Presigned Photo Uploads & Validated AI Disease Detection.**
- **Custom domain + separate `fieldfrost-prod` stack.**

---

## Designed and Developed by

**Mukesh Katturi**

- Email: [mukeshkatturi0723@gmail.com](mailto:mukeshkatturi0723@gmail.com)
- GitHub: [github.com/mukeshkatturi0723-dev](https://github.com/mukeshkatturi0723-dev)
- LinkedIn: [linkedin.com/in/mukesh-katturi-043941253](https://www.linkedin.com/in/mukesh-katturi-043941253)
- Portfolio: [portfolio-mukeshkatturi-70.vercel.app](https://portfolio-mukeshkatturi-70.vercel.app/)
