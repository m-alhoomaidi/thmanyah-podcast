/*
  Warnings:

  - A unique constraint covering the columns `[query,language]` on the table `search_query` will be added. If there are existing duplicate values, this will fail.
  - Made the column `language` on table `search_query` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "search_query" ALTER COLUMN "language" SET NOT NULL,
ALTER COLUMN "language" SET DEFAULT 'ar';

-- CreateIndex
CREATE UNIQUE INDEX "search_query_query_language_key" ON "search_query"("query", "language");
