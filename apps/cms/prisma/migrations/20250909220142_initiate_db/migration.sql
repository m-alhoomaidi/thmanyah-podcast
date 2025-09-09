-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('ADMIN', 'EDITOR');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MediaSourceType" AS ENUM ('INTERNAL', 'YOUTUBE', 'SPOTIFY', 'APPLE_PODCASTS', 'GOOGLE_PODCASTS', 'SOUNDCLOUD', 'EXTERNAL_URL');

-- CreateTable
CREATE TABLE "admin_user" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'EDITOR',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "admin_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "podcast" (
    "id" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "slug" TEXT NOT NULL,
    "description" JSONB,
    "category" TEXT,
    "language" TEXT NOT NULL DEFAULT 'ar',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "podcast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "season" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "podcast_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "season_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode" (
    "id" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publish_at" TIMESTAMP(3),
    "duration_sec" INTEGER,
    "summary" JSONB,
    "description" JSONB,
    "metadata" JSONB,
    "podcast_id" TEXT,
    "season_id" TEXT,
    "mediaSourceType" "MediaSourceType" NOT NULL DEFAULT 'INTERNAL',
    "external_url" TEXT,
    "thumbnail_url" TEXT,
    "captions_url" TEXT,
    "transcript" JSONB,
    "external_id" TEXT,
    "platform_metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "episode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "person" (
    "id" TEXT NOT NULL,
    "name" JSONB NOT NULL,
    "role" TEXT,
    "bio" JSONB,
    "avtar_url" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tag" (
    "id" TEXT NOT NULL,
    "name" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode_person" (
    "episode_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "role" TEXT,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "episode_person_pkey" PRIMARY KEY ("episode_id","person_id")
);

-- CreateTable
CREATE TABLE "episode_tag" (
    "episode_id" TEXT NOT NULL,
    "tag_id" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "episode_tag_pkey" PRIMARY KEY ("episode_id","tag_id")
);

-- CreateTable
CREATE TABLE "search_index" (
    "id" TEXT NOT NULL,
    "doc_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "lang" TEXT NOT NULL,
    "title_text" TEXT NOT NULL,
    "body_text" TEXT NOT NULL,
    "extra_text" TEXT,
    "podcast_id" TEXT,
    "publish_at" TIMESTAMP(3),
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "search_vec" BYTEA,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "search_index_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_user_email_key" ON "admin_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "podcast_slug_key" ON "podcast"("slug");

-- CreateIndex
CREATE INDEX "podcast_category_idx" ON "podcast"("category");

-- CreateIndex
CREATE INDEX "podcast_language_idx" ON "podcast"("language");

-- CreateIndex
CREATE UNIQUE INDEX "season_podcast_id_number_key" ON "season"("podcast_id", "number");

-- CreateIndex
CREATE UNIQUE INDEX "episode_slug_key" ON "episode"("slug");

-- CreateIndex
CREATE INDEX "episode_status_publish_at_idx" ON "episode"("status", "publish_at");

-- CreateIndex
CREATE INDEX "episode_podcast_id_season_id_status_publish_at_idx" ON "episode"("podcast_id", "season_id", "status", "publish_at");

-- CreateIndex
CREATE INDEX "episode_title_idx" ON "episode"("title");

-- CreateIndex
CREATE INDEX "episode_mediaSourceType_idx" ON "episode"("mediaSourceType");

-- CreateIndex
CREATE INDEX "episode_external_id_idx" ON "episode"("external_id");

-- CreateIndex
CREATE INDEX "person_name_idx" ON "person"("name");

-- CreateIndex
CREATE UNIQUE INDEX "tag_name_key" ON "tag"("name");

-- AddForeignKey
ALTER TABLE "season" ADD CONSTRAINT "season_podcast_id_fkey" FOREIGN KEY ("podcast_id") REFERENCES "podcast"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode" ADD CONSTRAINT "episode_podcast_id_fkey" FOREIGN KEY ("podcast_id") REFERENCES "podcast"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode" ADD CONSTRAINT "episode_season_id_fkey" FOREIGN KEY ("season_id") REFERENCES "season"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_person" ADD CONSTRAINT "episode_person_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_person" ADD CONSTRAINT "episode_person_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_tag" ADD CONSTRAINT "episode_tag_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_tag" ADD CONSTRAINT "episode_tag_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
