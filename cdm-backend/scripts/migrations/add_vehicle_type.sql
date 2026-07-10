DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'VehicleType'
  ) THEN
    EXECUTE 'CREATE TYPE "VehicleType" AS ENUM (''New'', ''Demo/Loaner'')';
  ELSE
    BEGIN
      EXECUTE 'ALTER TYPE "VehicleType" ADD VALUE IF NOT EXISTS ''Demo/Loaner''';
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

ALTER TABLE "lease_listings"
  ADD COLUMN IF NOT EXISTS "vehicle_type" "VehicleType" NOT NULL DEFAULT 'New';
