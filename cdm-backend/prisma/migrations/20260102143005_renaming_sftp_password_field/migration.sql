/*
  Warnings:

  - You are about to drop the column `sftpPassword` on the `dealers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "dealers" DROP COLUMN "sftpPassword",
ADD COLUMN     "sftp_password" TEXT;
