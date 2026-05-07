-- Make dealerId nullable in lease_listings so broker-owned listings are allowed
ALTER TABLE "lease_listings" ALTER COLUMN "dealerId" DROP NOT NULL;

-- Note: existing logic assumes dealerId present for many operations; application code
-- should handle cases where a lease listing is owned by a broker (broker_id set)
