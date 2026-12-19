# Deploying CDM to Vercel

This repository deploys the Next.js frontend and NestJS API together through Vercel Services. The root `vercel.json` sends the frontend's Next.js API routes to the frontend and other `/api/*` requests to NestJS.

## Vercel project settings

1. Import this repository as a single Vercel project and set its Root Directory to the repository root.
2. Set the Framework Preset to **Services**. Services are currently a Vercel beta feature.
3. Add the environment variables below in **Settings → Environment Variables** for Production and Preview, then redeploy. The ignored local `.env` files are not uploaded or read by Vercel.

## Required environment variables

Set these in the Vercel project environment. The Supabase URL and keys must refer to the same Supabase project for frontend sign-in and backend token verification to work.

For this staging deployment, use the Supabase project configured in the frontend's active local settings for both frontend and backend auth. The PostgreSQL `DATABASE_URL` can remain pointed at the separately configured database project if that is intentional.

### Frontend and shared auth

- `NEXT_PUBLIC_API_URL` — set to `/api` for same-domain API requests.
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_URL` — same project as the frontend Supabase values above.
- `SUPABASE_SERVICE_ROLE_KEY` — server-side only; mark as a Secret.
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — public key; use the correct test/live mode for each environment.

### Backend

- `DATABASE_URL`
- `DIRECT_URL` — direct PostgreSQL connection for Prisma migrations.
- `JWT_SECRET`
- `JWT_ACCESS_TTL` — seconds (for example `3600`) or a duration such as `3600s`.
- `JWT_COOKIE_NAME`

### Features that use external services

- SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_LEAD`, `SMTP_LEAD_FROM`, `ADMIN_USER`, `ADMIN_USER_LEAD`
- Supabase-backed server routes: `SUPABASE_SERVICE_ROLE_KEY`
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- HubSpot: `HUBSPOT_ACCESS_TOKEN`
- VIN lookup: `AUTO_DEV_API_KEY`
- Finance estimates: `NEXT_PUBLIC_API_NINJAS_KEY`
- Dealer SFTP: `SFTP_SERVER_HOST`, `SFTP_SERVER_USER`, `SFTP_SERVER_PASSWORD`, `SFTP_BASE_DIR`, `NEXT_PUBLIC_SFTP_HOST`, `NEXT_PUBLIC_SFTP_PORT`

Only add feature-specific variables when the corresponding feature is enabled. Keep private keys and passwords as Vercel Secrets. Values prefixed with `NEXT_PUBLIC_` are embedded in browser code and must be treated as public.

## Deploy

After saving the environment variables, deploy a Preview by pushing a non-production branch. Deploy Production from the configured production branch or with `vercel --prod`.

Vercel Services rewrites preserve the request path. NestJS therefore adds the `/api` prefix only in Vercel deployments; local Docker routing continues to strip the prefix in Nginx.
