# FieldFrost 2.1 — AWS Integration Readiness Blueprint

This document outlines the planned production AWS architecture without creating AWS resources or storing secrets in the frontend.

## Target Architecture

- **Frontend Hosting:** AWS Amplify Hosting (React + Vite static build)
- **Authentication:** Amazon Cognito User Pools (drop-in replacement for `src/services/authService.js`)
- **API Layer:** Amazon API Gateway (REST or HTTP API with Cognito JWT authorizer)
- **Compute:** AWS Lambda (Python 3.12)
- **Database:** Amazon DynamoDB (`Users`, `Fields`, `Reports`, `Notifications`, `SavedLocations`)
- **Image Storage:** Amazon S3 (presigned URL uploads for optional field observation photos, strict MIME & size limits)
- **Notifications:** Amazon SNS (topic/SMS/push delivery abstracted behind `src/services/notificationService.js`)

## Planned API Routes

- `GET /weather?lat={lat}&lon={lon}` — Proxy & cache Open-Meteo forecast responses
- `GET /risk?crop={id}&lat={lat}&lon={lon}&stage={stage}` — Server-side experimental crop-weather risk engine
- `GET /fields` · `POST /fields` · `PUT /fields/{id}` · `DELETE /fields/{id}`
- `GET /reports` · `POST /reports` · `PUT /reports/{id}` · `DELETE /reports/{id}`
- `GET /notifications` · `PUT /notifications/{id}/read`

## Security Principles

- Zero AWS secrets or IAM credentials in frontend code.
- Passwords are never stored in browser `localStorage` or `sessionStorage`.
- All private records (`fields`, `reports`, `notifications`) must be scoped by Cognito `sub` claim.
- Upload validation enforces image MIME types and maximum file size before issuing presigned URLs.
