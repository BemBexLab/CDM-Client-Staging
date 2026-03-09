/*
  Warnings:

  - A unique constraint covering the columns `[buyer_id,listing_id]` on the table `favorites` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "dealers" ADD COLUMN     "lead_email" VARCHAR DEFAULT 'leads@cardealmarketplace.com';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "zip" TEXT;

-- CreateIndex
CREATE INDEX "favorites_buyer_id_idx" ON "favorites"("buyer_id");

-- CreateIndex
CREATE INDEX "favorites_listing_id_idx" ON "favorites"("listing_id");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_buyer_id_listing_id_key" ON "favorites"("buyer_id", "listing_id");

-- CreateIndex
CREATE INDEX "vehicles_status_idx" ON "vehicles"("status");

-- CreateIndex
CREATE INDEX "vehicles_createdAt_idx" ON "vehicles"("createdAt");

-- CreateIndex
CREATE INDEX "vehicles_dealerId_idx" ON "vehicles"("dealerId");

-- CreateIndex
CREATE INDEX "vehicles_make_idx" ON "vehicles"("make");

-- CreateIndex
CREATE INDEX "vehicles_model_idx" ON "vehicles"("model");

-- CreateIndex
CREATE INDEX "vehicles_year_idx" ON "vehicles"("year");

-- CreateIndex
CREATE INDEX "vehicles_price_idx" ON "vehicles"("price");

-- CreateIndex
CREATE INDEX "vehicles_condition_idx" ON "vehicles"("condition");
