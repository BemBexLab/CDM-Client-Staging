ALTER TABLE "lease_deal_reservations"
  ADD COLUMN IF NOT EXISTS "notes" TEXT NOT NULL DEFAULT 'none';
