/*
  Warnings:

  - You are about to drop the column `avtar_url` on the `person` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "person" DROP COLUMN "avtar_url",
ADD COLUMN     "avatar_url" TEXT;
