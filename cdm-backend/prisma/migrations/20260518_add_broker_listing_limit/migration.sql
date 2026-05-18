-- Migration: add broker_listing_limit to global_lease_config
-- Generated as a safe, non-destructive ALTER for environments where `prisma migrate` cannot run.

ALTER TABLE IF EXISTS "global_lease_config"
  ADD COLUMN IF NOT EXISTS "broker_listing_limit" integer NOT NULL DEFAULT 5;

-- NOTE:
-- 1) Apply this SQL against your production DB (psql or your DB admin).
-- 2) After applying, mark the migration as applied in Prisma using:
--    npx prisma migrate resolve --applied 20260518_add_broker_listing_limit
-- 3) Then run:
--    npx prisma generate
-- to refresh the Prisma client.
