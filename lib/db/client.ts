import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Pooled client for general queries (pgbouncer transaction mode)
const pooledClient = postgres(process.env.DATABASE_URL!, { prepare: false });

export const db = drizzle(pooledClient, { schema });

// Unpooled client for migrations and RLS-sensitive ops that need full connection
export function getUnpooledDb() {
  const client = postgres(process.env.DATABASE_URL_UNPOOLED!);
  return drizzle(client, { schema });
}

export type Db = typeof db;
