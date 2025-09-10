-- CreateTable
CREATE TABLE "public"."search_query" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "language" TEXT,
    "filters" JSONB,
    "results_count" INTEGER NOT NULL DEFAULT 0,
    "search_time" INTEGER,
    "user_id" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "search_query_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."search_analytics" (
    "id" TEXT NOT NULL,
    "search_query_id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "language" TEXT,
    "results_count" INTEGER NOT NULL DEFAULT 0,
    "search_time" INTEGER,
    "user_id" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "clicked_result" TEXT,
    "clicked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "search_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."popular_search" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "language" TEXT,
    "search_count" INTEGER NOT NULL DEFAULT 1,
    "last_searched" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "popular_search_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."search_suggestion" (
    "id" TEXT NOT NULL,
    "suggestion" TEXT NOT NULL,
    "language" TEXT,
    "type" TEXT,
    "entity_id" TEXT,
    "popularity" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "search_suggestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."search_metrics" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_searches" INTEGER NOT NULL DEFAULT 0,
    "avg_search_time" DOUBLE PRECISION,
    "total_results" INTEGER NOT NULL DEFAULT 0,
    "avg_results" DOUBLE PRECISION,
    "language" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "search_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "search_query_query_idx" ON "public"."search_query"("query");

-- CreateIndex
CREATE INDEX "search_query_created_at_idx" ON "public"."search_query"("created_at");

-- CreateIndex
CREATE INDEX "search_query_language_idx" ON "public"."search_query"("language");

-- CreateIndex
CREATE UNIQUE INDEX "search_query_query_language_key" ON "public"."search_query"("query", "language");

-- CreateIndex
CREATE INDEX "search_analytics_query_idx" ON "public"."search_analytics"("query");

-- CreateIndex
CREATE INDEX "search_analytics_created_at_idx" ON "public"."search_analytics"("created_at");

-- CreateIndex
CREATE INDEX "search_analytics_language_idx" ON "public"."search_analytics"("language");

-- CreateIndex
CREATE UNIQUE INDEX "popular_search_query_key" ON "public"."popular_search"("query");

-- CreateIndex
CREATE INDEX "popular_search_search_count_idx" ON "public"."popular_search"("search_count");

-- CreateIndex
CREATE INDEX "popular_search_last_searched_idx" ON "public"."popular_search"("last_searched");

-- CreateIndex
CREATE INDEX "popular_search_language_idx" ON "public"."popular_search"("language");

-- CreateIndex
CREATE INDEX "search_suggestion_suggestion_idx" ON "public"."search_suggestion"("suggestion");

-- CreateIndex
CREATE INDEX "search_suggestion_language_idx" ON "public"."search_suggestion"("language");

-- CreateIndex
CREATE INDEX "search_suggestion_type_idx" ON "public"."search_suggestion"("type");

-- CreateIndex
CREATE INDEX "search_suggestion_popularity_idx" ON "public"."search_suggestion"("popularity");

-- CreateIndex
CREATE UNIQUE INDEX "search_suggestion_suggestion_language_key" ON "public"."search_suggestion"("suggestion", "language");

-- CreateIndex
CREATE INDEX "search_metrics_date_idx" ON "public"."search_metrics"("date");

-- CreateIndex
CREATE INDEX "search_metrics_language_idx" ON "public"."search_metrics"("language");

-- CreateIndex
CREATE UNIQUE INDEX "search_metrics_date_language_key" ON "public"."search_metrics"("date", "language");

-- AddForeignKey
ALTER TABLE "public"."search_analytics" ADD CONSTRAINT "search_analytics_search_query_id_fkey" FOREIGN KEY ("search_query_id") REFERENCES "public"."search_query"("id") ON DELETE CASCADE ON UPDATE CASCADE;
