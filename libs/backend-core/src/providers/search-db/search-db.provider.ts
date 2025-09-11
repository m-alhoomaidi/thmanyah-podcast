import { Provider, Logger } from "@nestjs/common";
import { Pool } from "pg";

export const SEARCH_DB = Symbol("SEARCH_DB");

export const SearchDbProvider: Provider = {
  provide: SEARCH_DB,
  useFactory: async () => {
    const log = new Logger("SearchDbProvider");
    const searchDbUrl = process.env.SEARCH_DB_URL!;
    const searchDbName = getDbNameFromUrl(searchDbUrl);

    // Ensure database exists before creating the pool
    await ensureDatabaseExists(searchDbUrl, searchDbName, log);
    await initSearchSchema(searchDbUrl, log);

    const pool = new Pool({
      connectionString: searchDbUrl,
      max: Number(process.env.SEARCH_DB_POOL_MAX ?? 10),
      idleTimeoutMillis: 30_000,
      statement_timeout: 10_000,
    });

    // test connect early
    await pool.query("SELECT 1");
    log.log(`search_db is ready ✅`);
    return pool;
  },
};

function getDbNameFromUrl(url: string): string {
  // crude parse: last path segment in connection string
  const m = url.split("/").pop();
  if (!m) throw new Error("Invalid SEARCH_DB_URL");
  return m?.split("?")[0];
}

async function ensureDatabaseExists(
  searchDbUrl: string,
  dbName: string,
  log: Logger
) {
  // First, try to connect to the target database
  try {
    const testPool = new Pool({
      connectionString: searchDbUrl,
      max: 1,
      connectionTimeoutMillis: 5000,
    });
    await testPool.query("SELECT 1");
    await testPool.end();
    log.log(`Database "${dbName}" already exists`);
    return;
  } catch (err: any) {
    if (err?.code === "3D000") {
      // Database does not exist
      log.log(
        `Database "${dbName}" does not exist, attempting to create it...`
      );
    } else {
      throw err;
    }
  }

  // If database doesn't exist, try to create it using a fallback connection
  const fallbackUrl = getFallbackConnectionUrl(searchDbUrl);
  const fallbackPool = new Pool({
    connectionString: fallbackUrl,
    max: 1,
    connectionTimeoutMillis: 5000,
  });

  try {
    await fallbackPool.query(
      `SELECT pg_advisory_lock(hashtext('ensure_db_${dbName}'))`
    );

    const { rows } = await fallbackPool.query<{ exists: boolean }>(
      `SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1) AS exists`,
      [dbName]
    );

    if (!rows[0]?.exists) {
      await fallbackPool.query(
        `CREATE DATABASE "${dbName}" WITH ENCODING 'UTF8' TEMPLATE template0`
      );
      log.log(`Created database "${dbName}"`);
    } else {
      log.log(`Database "${dbName}" already exists`);
    }
  } catch (err: any) {
    if (err?.code === "42P04") {
      log.warn(`Database "${dbName}" was created concurrently (ok)`);
    } else {
      log.error(`Failed to create database "${dbName}":`, err.message);
      throw new Error(
        `Database "${dbName}" does not exist and could not be created. Please create it manually or check your connection settings.`
      );
    }
  } finally {
    try {
      await fallbackPool.query(
        `SELECT pg_advisory_unlock(hashtext('ensure_db_${dbName}'))`
      );
    } catch {}
    await fallbackPool.end();
  }
}

function getFallbackConnectionUrl(originalUrl: string): string {
  // Try to connect to the default 'postgres' database instead
  // This assumes the same host, port, and credentials but different database name
  const url = new URL(originalUrl);
  url.pathname = "/postgres"; // Connect to default postgres database
  return url.toString();
}

async function initSearchSchema(searchDbUrl: string, log: Logger) {
  const pool = new Pool({
    connectionString: searchDbUrl,
    max: Number(process.env.SEARCH_DB_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    statement_timeout: 10_000,
  });

  try {
    const sql = `
      -- Extensions
      CREATE EXTENSION IF NOT EXISTS unaccent;

     
      -- Table
      CREATE TABLE IF NOT EXISTS "search_index" (
        "id" TEXT PRIMARY KEY,
        "doc_id" TEXT NOT NULL,
        "kind" TEXT NOT NULL,
        "lang" TEXT NOT NULL,
        "title_text" TEXT NOT NULL,
        "body_text" TEXT NOT NULL,
        "extra_text" TEXT,
        "podcast_id" TEXT,
        "publish_at" TIMESTAMPTZ,
        "status" TEXT,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ,
        "search_vec" tsvector GENERATED ALWAYS AS (
          setweight(to_tsvector('simple', coalesce("title_text", '')), 'A') ||
          setweight(to_tsvector('simple', coalesce("body_text",  '')), 'B') ||
          setweight(to_tsvector('simple', coalesce("extra_text", '')), 'C')
        ) STORED
      );

      -- Indexes
      CREATE INDEX IF NOT EXISTS "search_index_search_vec_idx" ON "search_index" USING gin("search_vec");
      CREATE INDEX IF NOT EXISTS "search_index_doc_id_idx"     ON "search_index"("doc_id");
      CREATE INDEX IF NOT EXISTS "search_index_kind_idx"       ON "search_index"("kind");
      CREATE INDEX IF NOT EXISTS "search_index_lang_idx"       ON "search_index"("lang");
      CREATE INDEX IF NOT EXISTS "search_index_status_pub_idx" ON "search_index"("status","publish_at" DESC);
      CREATE INDEX IF NOT EXISTS "search_index_podcast_id_idx" ON "search_index"("podcast_id");
    `;
    await pool.query(sql);
  } finally {
    await pool.end();
  }
}
