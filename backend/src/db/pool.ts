import { Pool, QueryResult } from "pg";
import { AsyncLocalStorage } from "node:async_hooks";

export type SqlEntry = {
  text: string;
  params: unknown[];
  durationMs: number;
};

type RequestContext = {
  requestId: string;
  sql: SqlEntry[];
  pipeline: string[];
};

export const requestContext = new AsyncLocalStorage<RequestContext>();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

const originalQuery = pool.query.bind(pool) as (
  text: string,
  values?: unknown[],
) => Promise<QueryResult>;

pool.query = ((text: string, values?: unknown[]) => {
  const context = requestContext.getStore();
  const start = performance.now();
  const params = values ?? [];
  context?.pipeline.push("SQL");
  return originalQuery(text, values).then((value) => {
    if (context) {
      context.sql.push({ text, params, durationMs: performance.now() - start });
    }
    return value;
  }).catch((error) => {
    if (context) {
      context.sql.push({ text, params, durationMs: performance.now() - start });
    }
    throw error;
  });
}) as typeof pool.query;
