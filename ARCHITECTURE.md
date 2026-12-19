# CareerForge — Architecture & Commercial Free-Tier Verification

> Tagline: **Build • Optimize • Get Hired**
> Budget Constraint: **₹0 initial upfront subscription**

## 1. Verified Hosting & Commercial-Use Terms

| Service | Free Tier Commercial Use? | Key Limits to Watch | Decision |
| --- | --- | --- | --- |
| **Vercel Hobby** | **NO** — Explicitly restricted to personal/non-commercial use. | Revenue-generating / commercial sites violate ToS. | **Rejected** |
| **Cloudflare Workers + `@opennextjs/cloudflare`** | **YES** — Commercial use permitted on Free plan. | 100,000 req/day, 10 ms CPU per invocation, 3 MiB compressed Worker bundle limit. | **Selected** |
| **Supabase (Auth + Postgres + Storage)** | **YES** — Commercial use permitted on Free plan. | 500 MB DB, 50,000 MAU, 1 GB Storage, 5 GB egress/month, 2 active projects, pauses after 7 days inactivity. | **Selected** |
| **Resend (Transactional Email)** | **YES** — Commercial use permitted on Free plan. | 3,000 emails/month, 100 emails/day cap, up to 3 verified domains. | **Selected** |
| **Razorpay (India Payments)** | **YES** — ₹0 setup & ₹0 AMC (standard ~2% + GST on processing fee after startup promo/threshold). | Requires merchant KYC & approval before live payments; build in **Test Mode** first. | **Selected** |
| **AI Provider (Gemini API free tier / fallback)** | Evaluate current terms & quotas in Stage 4 before enabling live traffic. | Strict rate limits / quotas; implement fair-use throttling & graceful fallback messages. | **Pending Stage 4** |

> Important: Because Cloudflare Workers Free enforces a **10 ms CPU limit per invocation** and **3 MiB bundle size**, keep SSR lightweight, avoid heavy Node.js binary libraries inside Workers, and generate PDF/DOCX cleanly in the browser or lightweight streaming JS libraries evaluated in Stage 2 (e.g., `pdf-lib` / `@react-pdf/renderer` / `docx`).

## 2. Folder Structure

```text
CareerForge/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── icon.svg
│   │   ├── page.tsx                  # Homepage (Stage 1)
│   │   ├── resume-builder/page.tsx   # Stage 2
│   │   ├── optimize/page.tsx         # Stage 4
│   │   ├── analyzer/page.tsx         # Stage 4
│   │   ├── jobs/page.tsx             # Stage 5
│   │   ├── internships/page.tsx      # Stage 5
│   │   ├── login/page.tsx            # Stage 3
│   │   ├── register/page.tsx         # Stage 3
│   │   ├── dashboard/page.tsx        # Stage 3
│   │   ├── admin/login/page.tsx      # Stage 6 (footer-only link)
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── privacy-policy/page.tsx
│   │   ├── terms/page.tsx
│   │   └── refund-policy/page.tsx
│   ├── components/
│   │   ├── brand/CareerForgeLogo.tsx
│   │   ├── layout/SiteHeader.tsx
│   │   ├── layout/SiteFooter.tsx
│   │   ├── home/                     # Hero, Services, Analyzer Preview, Opportunities, How It Works, FAQ
│   │   ├── shared/                   # StageNoticePage, LegalPageLayout
│   │   └── ui/                       # Button, Badge, Card, Container, SectionHeading
│   ├── lib/
│   │   ├── constants.ts
│   │   └── utils.ts
│   └── types/index.ts
├── supabase/migrations/              # Stage 3
├── .env.example
├── next.config.ts
├── open-next.config.ts
├── wrangler.jsonc
└── tsconfig.json
```

## 3. External Accounts Required (for Stages 3–7)

1. **Cloudflare** account (free tier) for Workers deployment via Wrangler.
2. **Supabase** account (free tier) for Auth (Google OAuth + Email), PostgreSQL, and Private Storage buckets.
3. **Google Cloud Console** OAuth client ID/secret (free) for Supabase Google login.
4. **Razorpay** account (Test Mode keys immediately; KYC + live approval before accepting real INR).
5. **Resend** account (free tier) + a verified sending domain when ready for transactional emails.
6. **AI API key** (free-tier Gemini/Groq key for Stage 4 — server-side only).
7. **Adzuna / public ATS feeds** (optional credentials for Stage 5 job discovery).

## 4. Technical Blockers & Notes

- PowerShell script execution policy blocks `npm.ps1` on this machine; use `npm.cmd` and `npx.cmd`.
- Razorpay live payments cannot be activated until merchant KYC approval is completed.
- Custom domain DNS is needed later for Resend domain verification and professional email delivery.
- Stage 1 includes baseline legal policy drafts — review with qualified legal counsel before commercial launch.
- Stage 7 will verify `@opennextjs/cloudflare` build output, bundle size under 3 MiB, security headers, RLS policies, and responsive layouts.
