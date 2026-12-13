# Justin Idoine — Premium Real Estate Website with IDX, Strapi-Style CMS & Lead CRM

Production-ready personal real estate web platform built for **Justin Idoine** (affiliated with **Real Brokerage**), engineered for Google Ads lead generation, technical SEO, Core Web Vitals, and extensible MLS/IDX integration.

## Core Architecture

- **Framework**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui primitives, Lucide icons.
- **IDX Property Engine (`src/lib/idx/`)**:
  - Unified `IDXService` supporting `simplyrets_sandbox` (live default free RESO developer sandbox), `repliers`, `reso_web_api` (Bridge/Spark/Trestle/MLS Grid), `idx_broker`, `ihomefinder`, `showcase_idx`, and `demo` fallback—plus an approved hosted IDX widget mode configurable in `/admin`.
  - Components: `PropertySearch` (with `/api/idx/suggest` autocomplete), `PropertyGrid`, `PropertyDetails`, `PropertyMap`, `SavedProperties`, `PropertyAlerts`.
- **Strapi-Style CMS & CRM Portal (`/admin`)**:
  - Protected via Next.js `src/proxy.ts` + HTTP-only HMAC-SHA256 session cookies (`src/lib/security/auth.ts`), rate limiting, and same-origin CSRF verification.
  - **CRM**: Full Lead CRUD, status pipeline, internal follow-up notes, GCLID/GBRAID/WBRAID/UTM attribution inspection, and formula-injection-safe CSV export.
  - **CMS**: Single Types (`Homepage & Sections`, `Settings & Ads IDs`), Collection Types (`Neighborhood Guides`, `Page FAQs`, `Testimonials`), and WebP Media Library (`<150KB` verified).
- **Storage Layer (`src/lib/storage/`)**:
  - Atomic JSON file CRUD initially (`data/*.json`) with seamless switch to PostgreSQL / Supabase (`supabase/schema.sql`) via `DATA_STORAGE_PROVIDER=supabase`.
- **Google Ads & Analytics**:
  - Google Tag Manager, GA4, Google Ads Enhanced Conversions (SHA-256 normalized email/phone), and server-confirmed conversion events (`buyer_form_submit`, `seller_form_submit`, `valuation_form_submit`, `property_inquiry_submit`, `showing_request_submit`, `phone_click`, `email_click`, `recruitment_click`).

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run dev
```

For environment variables, MLS approval requirements, Supabase SQL setup, Google Ads/GTM configuration, and Vercel deployment steps, see [DEPLOYMENT_AND_SETUP.md](./DEPLOYMENT_AND_SETUP.md).
