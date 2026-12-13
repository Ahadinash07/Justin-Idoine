# Justin Idoine — Real Estate Website & IDX Platform Setup Guide

## 1. Environment Variables Required

Copy `.env.example` to `.env.local` for local development, or configure these in Vercel Project Settings -> Environment Variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes (Prod) | Canonical base URL (e.g., `https://justinidoine.com`) for sitemap, robots, and Open Graph |
| `AUTH_SECRET` | Yes (Prod) | Strong 32+ char random secret used to sign HTTP-only HMAC-SHA256 admin session cookies |
| `ADMIN_EMAIL` | Yes | Admin login email for `/admin` |
| `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH` | Yes | Admin login password (or `scrypt` `salt:hash` format) |
| `DATA_STORAGE_PROVIDER` | Yes | `json` (initial local CRUD) or `supabase` (recommended for Vercel production) |
| `NEXT_PUBLIC_SUPABASE_URL` | If Supabase | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | If Supabase | Server-only Supabase Service Role key (never exposed to browser) |
| `IDX_PROVIDER` | Yes | `demo`, `idx_broker`, `showcase_idx`, `ihomefinder`, or `reso_web_api` |
| `IDX_BROKER_API_KEY` | If IDX Broker | Server-side API key for IDX Broker |
| `IDX_BROKER_ANCESTORY` | Optional | Optional IDX Broker ancillary key |
| `SHOWCASE_IDX_API_KEY` | If Showcase IDX | Server-side API token for Showcase IDX |
| `SHOWCASE_IDX_WEBSITE_ID` | If Showcase IDX | Showcase IDX website identifier |
| `IHOMEFINDER_USERNAME` / `IHOMEFINDER_PASSWORD` | If iHomefinder | HTTP Basic Auth credentials for `idxhome.com/api/v1/client` |
| `RESO_API_URL` / `RESO_ACCESS_TOKEN` | If RESO Web API | RESO Web API / SimplyRETS endpoint + Bearer or Basic Auth |
| `NEXT_PUBLIC_GTM_ID` | Optional | Google Tag Manager container ID (`GTM-XXXXXXX`) |
| `NEXT_PUBLIC_GA4_ID` | Optional | Google Analytics 4 measurement ID (`G-XXXXXXXXXX`) |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Optional | Google Ads tag ID (`AW-XXXXXXXXX`) |
| `LEAD_NOTIFICATION_WEBHOOK_URL` | Optional | Webhook URL (Zapier / Slack / CRM) notified on new lead capture |

> **Security Note:** Private keys (`AUTH_SECRET`, `ADMIN_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY`, IDX API keys) are strictly read in server-side API routes and Server Components—never exposed to frontend client bundles.

---

## 2. Storage Architecture: Initial JSON CRUD + Supabase Production Schema

### Initial JSON Mode (`DATA_STORAGE_PROVIDER=json`)
- Stores CMS content, CRM leads, conversion events, property alerts, and saved listings in `data/*.json` using atomic temp-file writes (`writeFile` + `rename`) and serialized per-file write queues.
- On read-only serverless environments where local disk writes are disallowed, the repository falls back cleanly to `/tmp/justin-idoine-data`, while clearly flagging ephemeral storage in `/admin` -> **IDX & Security Health**.

### Production Database Mode (`DATA_STORAGE_PROVIDER=supabase`)
1. Create a Supabase project.
2. Execute `supabase/schema.sql` in the Supabase SQL Editor. It provisions:
   - `public.cms_documents`
   - `public.leads` (indexed on `created_at`, `category`, `status`, and `gclid`)
   - `public.tracking_events`
   - `public.property_alerts`
   - Strict Row Level Security (`RLS`) policies blocking anonymous browser access so all writes pass exclusively through Next.js API validation & rate-limiting.
3. Set `DATA_STORAGE_PROVIDER=supabase`, `NEXT_PUBLIC_SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel.

---

## 3. IDX Integration Instructions (`IDXService`)

All property searches route through `src/lib/idx/idx-service.ts`:
- `src/lib/idx/providers/demo.ts` — Active when `IDX_PROVIDER=demo` or credentials are absent. Displays clearly labelled **Sample Preview Data** (`isDemo: true`) and never pretends demo properties are live MLS listings.
- `src/lib/idx/providers/idx-broker.ts` — Adapter for IDX Broker REST API.
- `src/lib/idx/providers/showcase-idx.ts` — Adapter for Showcase IDX API.
- `src/lib/idx/providers/ihomefinder.ts` — Adapter for iHomefinder API.

### Switching to a Live IDX Feed
1. Obtain an approved IDX vendor account (IDX Broker, Showcase IDX, or iHomefinder).
2. Set `IDX_PROVIDER` (`idx_broker` | `showcase_idx` | `ihomefinder`) and the corresponding API credentials in Vercel environment variables.
3. Redeploy. `IDXService` switches automatically without rebuilding any frontend pages or forms.

---

## 4. MLS Approval & Compliance Requirements

Before activating live MLS feeds:
1. Justin Idoine and Real Brokerage must complete the local MLS IDX participation & vendor data license paperwork.
2. Verify that displayed listing attribution (`listingOfficeAttribution`), brokerage disclosures (`mlsDisclosures`), and Equal Housing Opportunity statements match the local MLS board's IDX display rules.
3. Confirm whether the MLS permits indexing individual `/properties/[listingId]` pages. Currently `src/app/properties/[listingId]/page.tsx` sets `robots: { index: false }` while in Demo Mode.
4. Confirm Justin's official licensed service areas, office address, phone number, email, and authorized headshot in `/admin` -> **Settings & Ads IDs** before launching paid ads.

---

## 5. Google Ads, GTM & GA4 Setup Instructions

1. Add your `GTM-XXXXXXX`, `G-XXXXXXXXXX`, and `AW-XXXXXXXXX` IDs either in `.env.local` / Vercel OR directly inside `/admin` -> **Settings & Ads IDs**.
2. Create GTM Custom Event triggers matching these exact event names pushed to `window.dataLayer` **only after backend API storage succeeds**:
   - `buyer_form_submit`
   - `seller_form_submit`
   - `valuation_form_submit`
   - `property_inquiry_submit`
   - `showing_request_submit`
   - `phone_click`
   - `email_click`
   - `recruitment_click`
3. Enable **Enhanced Conversions for Leads** in Google Ads and map the `user_data.sha256_email_address` and `user_data.sha256_phone_number` fields pushed on confirmed form submissions.
4. Every form automatically captures `gclid`, `gbraid`, `wbraid`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, and `landing_page` into first-party storage and persists them to the CRM lead record for offline conversion import or ROI auditing.

---

## 6. Deployment Instructions (Vercel)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository into Vercel (Framework Preset: **Next.js**).
3. Add all production environment variables (`AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, `DATA_STORAGE_PROVIDER=supabase`, Supabase keys, and GTM/Ads IDs).
4. Run `npm run build` verification and deploy.
5. Visit `/admin/login` to verify Strapi-style CMS editing, Media Library `.webp` (<150KB) audit, and CRM lead attribution tracking.
