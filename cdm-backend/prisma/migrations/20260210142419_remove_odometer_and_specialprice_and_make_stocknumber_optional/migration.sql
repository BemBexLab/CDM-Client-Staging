/*
  Warnings:

  - You are about to drop the column `odometer` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `special_price` on the `vehicles` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "vehicles_stockNumber_key";

-- AlterTable
ALTER TABLE "vehicles" DROP COLUMN "odometer",
DROP COLUMN "special_price",
ALTER COLUMN "stockNumber" DROP NOT NULL;
