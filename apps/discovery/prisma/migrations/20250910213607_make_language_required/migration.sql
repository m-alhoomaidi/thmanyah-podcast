/*
  Warnings:

  - Made the column `language` on table `popular_search` required. This step will fail if there are existing NULL values in that column.
  - Made the column `language` on table `search_analytics` required. This step will fail if there are existing NULL values in that column.
  - Made the column `language` on table `search_suggestion` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "popular_search" ALTER COLUMN "language" SET NOT NULL,
ALTER COLUMN "language" SET DEFAULT 'ar';

-- AlterTable
ALTER TABLE "search_analytics" ALTER COLUMN "language" SET NOT NULL,
ALTER COLUMN "language" SET DEFAULT 'ar';

-- AlterTable
ALTER TABLE "search_suggestion" ALTER COLUMN "language" SET NOT NULL,
ALTER COLUMN "language" SET DEFAULT 'ar';
