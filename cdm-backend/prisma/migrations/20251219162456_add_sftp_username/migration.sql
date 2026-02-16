/*
  Warnings:

  - A unique constraint covering the columns `[sftp_username]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "sftp_username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_sftp_username_key" ON "users"("sftp_username");
