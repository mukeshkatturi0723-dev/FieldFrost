# FieldFrost 4.0 — Community-Informed Agricultural Intelligence & Family Guardian Network

**Tagline:** *"Protecting Every Field, Connecting Every Family."*  
**Event:** AWS Winter Hacks 2026

## The Real-World Problem
Many farmers do not own smartphones or struggle with complicated weather and agricultural apps. Their children and family members often live away for work or study and want a simple, trustworthy way to monitor their parents' fields remotely.

## The Solution
**FieldFrost 4.0** bridges smartphone-owning family members and farmers with basic phones:
- **Family Guardian Network:** Register a father's or mother's farm (with explicit consent), attach farms and fields, monitor live village weather, experimental crop-risk indicators, and alerts remotely.
- **Clean 5-Tab Navigation:** `Home` · `Weather` · `Disease Intelligence` · `Alerts` · `My Fields`, plus a minimal header with clickable location, alert bell, and three-dot settings menu.
- **Real Open-Meteo Weather & Geocoding:** Live current conditions, hourly forecast, 7-day forecast, village search & confirmation, offline caching with timestamps.
- **Responsible Disease Intelligence:** Real crop & disease photos (Paddy, Maize, Wheat, Chilli), safe home/organic remedies, general medicine references, side-by-side leaf photo comparison, WhatsApp share, and free Kisan Helpline (`1800-180-1551`). *(No fake AI diagnosis claimed.)*
- **Intelligent Alerts & Village Risk Radar:** Deduplicated weather/field/community alerts with acknowledgement tracking, plus village-level clustering of farmer-submitted observations.
- **Instant 6-Language Voice Assistant:** Natural Telugu, Tamil, Hindi, Kannada, Malayalam, and English playback via cached same-origin `/api/tts` MP3 streaming + Web Speech STT.
- **Offline & Low-Data Mode:** Cached last weather response, offline banner, service worker app shell, and Low-Data Mode toggle for 2G/3G networks.

## AWS Serverless Backend (`backend/`)
- `backend/lambda/handler.py` — Python 3.12 Lambda implementing:
  - `GET /health` · `GET /weather`
  - `GET /fields` · `POST /fields` · `GET /fields/{id}` · `PUT /fields/{id}` · `DELETE /fields/{id}` · `GET /fields/{id}/risk`
  - `GET /farmers` · `POST /farmers` (consent required, phone masked/omitted in responses)
  - `GET /community-reports` · `POST /community-reports`
  - `GET /alerts` · `POST /alerts/{id}/ack` · `GET /notifications`
- `backend/template.yaml` — AWS SAM template (API Gateway HTTP API + Lambda Python 3.12 + 5 DynamoDB tables with narrowly scoped IAM permissions and configurable CORS)
- **Status:** Ready for deployment; **NOT yet deployed** to AWS. Authentication and user-level data isolation are required before production.

## Local Setup
```bash
cd frontend
npm install
npm run dev
```
Production build:
```bash
npm run build
```

Frontend API configuration uses `frontend/.env` (`VITE_API_BASE_URL`). Leave it empty for local Demo Mode, or set it to your deployed API Gateway `ApiUrl` after running `sam deploy`. Live backend failures do not silently fall back to mock data.

## Future Scope (Clearly Labelled — Not Yet Operational)
- **WhatsApp Business Platform notifications** (official API, templates, opt-in, messaging charges)
- **SMS Alerts** (Indian SMS provider + TRAI DLT compliance + messaging charges)
- **Automated Telugu Voice Calls** (telephony provider + Polly Neural + call charges)
- **Validated AI crop disease diagnosis model** & **authorized expert verification**
- **Amazon Cognito production authentication** (replaces current demo session)
