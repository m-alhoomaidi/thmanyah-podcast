#!/usr/bin/env node

/**
 * Simple script to setup PostgreSQL search indexes (No Functions/Triggers)
 * Run with: node scripts/setup-search-simple.js
 */

const { PrismaClient } = require('@prisma/client');

async function setupSimpleSearchIndexes() {
  const prisma = new PrismaClient();

  try {
    console.log('🔍 Setting up simple PostgreSQL search indexes...');

    // Execute each statement individually
    console.log('📝 Executing SQL setup...');

    try {
      // 1. Create the search_index table
      console.log('   📋 Creating search_index table...');
      await prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS "search_index" (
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
          "search_vec" tsvector GENERATED ALWAYS AS (
            setweight(to_tsvector('simple', coalesce("title_text", '')), 'A') ||
            setweight(to_tsvector('simple', coalesce("body_text",  '')), 'B') ||
            setweight(to_tsvector('simple', coalesce("extra_text", '')), 'C')
          ) STORED,
          "deleted_at" TIMESTAMP(3),
          CONSTRAINT "search_index_pkey" PRIMARY KEY ("id")
        )
      `;
      console.log('   ✅ search_index table created');

      // 2. Create GIN index for full-text search
      console.log('   📋 Creating search vector index...');
      await prisma.$executeRaw`
        CREATE INDEX IF NOT EXISTS "search_index_search_vec_idx" ON "search_index" USING gin(search_vec)
      `;
      console.log('   ✅ Search vector index created');

      // 3. Create other indexes
      console.log('   📋 Creating additional indexes...');
      await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "search_index_doc_id_idx" ON "search_index"("doc_id")`;
      await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "search_index_kind_idx" ON "search_index"("kind")`;
      await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "search_index_lang_idx" ON "search_index"("lang")`;
      await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "search_index_podcast_id_idx" ON "search_index"("podcast_id")`;
      await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "search_index_status_publish_at_idx" ON "search_index"("status", "publish_at")`;
      console.log('   ✅ Additional indexes created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  Some objects already exist (this is fine)');
      } else {
        console.error('❌ Error executing SQL:', error.message);
        throw error;
      }
    }

    console.log('✅ Simple search indexes setup completed!');

    // Test basic table creation
    console.log('🧪 Testing search table...');

    try {
      // Test if table exists by counting records
      const result =
        await prisma.$queryRaw`SELECT COUNT(*) as count FROM search_index`;
      console.log(
        `✅ Search table is working! Current records: ${result[0].count}`,
      );
    } catch (error) {
      console.log('⚠️  Search table test failed:', error.message);
    }
  } catch (error) {
    console.error('❌ Error setting up search indexes:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  setupSimpleSearchIndexes();
}

module.exports = { setupSimpleSearchIndexes };
