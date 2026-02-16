/*
  Warnings:

  - You are about to drop the column `dealer_name` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `is_dealer` on the `users` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[vin]` on the table `vehicles` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "users" DROP COLUMN "dealer_name",
DROP COLUMN "is_dealer";

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_vin_key" ON "vehicles"("vin");
