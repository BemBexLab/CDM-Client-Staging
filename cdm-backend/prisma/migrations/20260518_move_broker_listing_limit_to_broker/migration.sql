-- Move broker listing limit from global lease config to brokers

ALTER TABLE "brokers"
  ADD COLUMN IF NOT EXISTS "broker_listing_limit" INTEGER NOT NULL DEFAULT 5;

-- Preserve existing brokers with the default limit explicitly.
UPDATE "brokers"
SET "broker_listing_limit" = 5
WHERE "broker_listing_limit" IS NULL;

-- The old global column is no longer used by the application schema.
ALTER TABLE "global_lease_config"
  DROP COLUMN IF EXISTS "broker_listing_limit";
