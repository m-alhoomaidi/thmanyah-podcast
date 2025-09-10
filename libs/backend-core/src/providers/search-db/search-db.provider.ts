import { Provider } from "@nestjs/common";
import { Pool } from "pg";

export const SEARCH_DB = Symbol("SEARCH_DB");

export const SearchDbProvider: Provider = {
  provide: SEARCH_DB,
  useFactory: async () => {
    const pool = new Pool({
      connectionString: process.env.SEARCH_DB_URL,
      max: Number(process.env.SEARCH_DB_POOL_MAX ?? 10),
      idleTimeoutMillis: 30_000,
      statement_timeout: 10_000,
    });
    // test connect early
    await pool.query("SELECT 1");
    return pool;
  },
};
