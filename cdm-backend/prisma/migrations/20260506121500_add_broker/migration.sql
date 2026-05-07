-- CreateTable
CREATE TABLE "brokers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL DEFAULT '',
    "phone" TEXT,
    "fakePhone" TEXT DEFAULT '+1 786 673 9161',
    "description" TEXT,
    "adress" TEXT,
    "zip" TEXT,
    "role" "Role" NOT NULL DEFAULT 'BUYER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "profile_picture" TEXT,
    "lead_email" VARCHAR DEFAULT 'leads@cardealmarketplace.com',

    CONSTRAINT "brokers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "brokers_email_key" ON "brokers"("email");

-- Add broker_id to Lead
ALTER TABLE "Lead" ADD COLUMN "broker_id" TEXT;
-- CreateIndex
CREATE INDEX "Lead_broker_id_idx" ON "Lead"("broker_id");
-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add buyer_broker_id to favorites
ALTER TABLE "favorites" ADD COLUMN "buyer_broker_id" TEXT;
-- CreateIndex
CREATE INDEX "favorites_buyer_broker_id_idx" ON "favorites"("buyer_broker_id");
-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_buyer_broker_id_fkey" FOREIGN KEY ("buyer_broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add broker_id to lease_listings
ALTER TABLE "lease_listings" ADD COLUMN "broker_id" TEXT;
-- CreateIndex
CREATE INDEX "lease_listings_broker_id_idx" ON "lease_listings"("broker_id");
-- AddForeignKey
ALTER TABLE "lease_listings" ADD CONSTRAINT "lease_listings_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
