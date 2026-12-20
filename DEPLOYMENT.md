# Uphariq E-Commerce Platform — Production Deployment & Operations Guide

## 1. Architecture Summary
- **Framework:** Next.js 16 (App Router, TypeScript, React Server Components) + Tailwind CSS 4
- **Database:** PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`, 38 commerce/CRM/CMS/SEO/Audit models)
- **Caching:** Redis (`ioredis`) with automatic in-memory fallback
- **Rich Text CMS:** Tiptap Blog Editor + No-Code Homepage Visual CMS
- **Animations:** GSAP with `prefers-reduced-motion` accessibility compliance
- **Security:** HTTP-only JWT + PostgreSQL sessions, 11-role RBAC, TOTP MFA, AES-256-GCM encrypted integration credentials, HMAC-SHA256 payment webhooks with idempotency, transactional stock deduction, OWASP CSP/HSTS headers.

## 2. Environment Setup
1. Copy `.env.example` to `.env` and populate all production secrets:
   - `DATABASE_URL` (PostgreSQL with SSL, e.g. Neon, Supabase, or AWS RDS)
   - `REDIS_URL` (Upstash Redis or managed Redis)
   - `NEXT_PUBLIC_SITE_URL="https://www.uphariq.com"`
   - `JWT_SECRET` (generate via `openssl rand -hex 32`)
   - `CREDENTIALS_ENCRYPTION_KEY` (generate via `openssl rand -hex 32`)
   - `WEBHOOK_SIGNING_SECRET` (generate via `openssl rand -hex 32`)

## 3. Database Migration & Real Uphariq Seed
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

## 4. Remaining Production Credentials (Configure in Admin → Integration Manager)
All external connectors intentionally remain **Not Connected** until real production accounts are configured and tested:
- **Payments:** Razorpay (`Key ID`, `Key Secret`, `Webhook Secret`), Cashfree, or Stripe. Configure webhook endpoint at `https://www.uphariq.com/api/webhooks/payments`.
- **Shipping:** Shiprocket or Delhivery API credentials for live courier booking & AWB sync.
- **Google Merchant Center:** Submit live feed URL `https://www.uphariq.com/api/feeds/google-merchant?format=xml` (or `?format=csv`).
- **Meta Catalog & CAPI:** Submit `https://www.uphariq.com/api/feeds/meta-catalog?format=csv` and configure Meta Pixel ID + Conversions API Access Token.
- **Search & Analytics:** Submit `https://www.uphariq.com/sitemap.xml` in Google Search Console & Bing Webmaster Tools; configure GA4 / GTM / Clarity IDs.
- **AI Assistant (Optional):** Add `OPENAI_API_KEY` if you want LLM prose over the built-in grounded catalog RAG engine.

## 5. Automated Testing & Production Build
```bash
npx vitest run
npm run build
npm run start
```

## 6. Database Backup & Recovery
```bash
# Daily encrypted backup
pg_dump "$DATABASE_URL" | gzip > "uphariq_$(date +%F).sql.gz"
# Restore
gunzip -c uphariq_YYYY-MM-DD.sql.gz | psql "$DATABASE_URL"
```
