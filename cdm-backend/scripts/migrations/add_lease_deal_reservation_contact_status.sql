ALTER TABLE "lease_deal_reservations"
  ADD COLUMN IF NOT EXISTS "contact_status" TEXT NOT NULL DEFAULT 'Not contacted';
