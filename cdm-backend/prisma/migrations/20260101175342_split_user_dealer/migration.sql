/*
  Warnings:

  - You are about to drop the column `buyer_dealer_id` on the `favorites` table. All the data in the column will be lost.
  - You are about to drop the column `buyer_user_id` on the `favorites` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_dealer_id` on the `notifications` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_user_id` on the `notifications` table. All the data in the column will be lost.
  - Added the required column `buyer_id` to the `favorites` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "favorites" DROP CONSTRAINT "favorites_buyer_dealer_id_fkey";

-- DropForeignKey
ALTER TABLE "favorites" DROP CONSTRAINT "favorites_buyer_user_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_recipient_dealer_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_recipient_user_id_fkey";

-- AlterTable
ALTER TABLE "dealers" ALTER COLUMN "role" SET DEFAULT 'BUYER';

-- AlterTable
ALTER TABLE "favorites" DROP COLUMN "buyer_dealer_id",
DROP COLUMN "buyer_user_id",
ADD COLUMN     "buyer_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "recipient_dealer_id",
DROP COLUMN "recipient_user_id",
ADD COLUMN     "recipient_id" TEXT;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "dealers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "dealers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
