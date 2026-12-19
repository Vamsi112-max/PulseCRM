import { randomUUID } from "node:crypto";
import { NextFunction, Request, Response } from "express";
import { requestContext } from "../db/pool.js";

export type RequestRecord = {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  query: Record<string, unknown>;
  body: unknown;
  statusCode: number;
  durationMs: number;
  responseBody: unknown;
  sql: Array<{ text: string; params: unknown[]; durationMs: number }>;
  pipeline: string[];
};

const records: RequestRecord[] = [];
const listeners = new Set<(record: RequestRecord) => void>();

export const getRecords = () => records;
export const clearRecords = () => records.splice(0);
export const subscribe = (listener: (record: RequestRecord) => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function responseBody(body: unknown): unknown {
  if (typeof body !== "string") return body;
  if (!body) return null;
  try { return JSON.parse(body); } catch { return body.slice(0, 4000); }
}

function truncate(value: unknown): unknown {
  const serialized = JSON.stringify(value);
  if (!serialized || serialized.length <= 4000) return value;
  return serialized.slice(0, 4000);
}

export function inspectMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.path.startsWith("/dev")) return next();

  const id = randomUUID();
  const start = performance.now();
  const context = { requestId: id, sql: [] as RequestRecord["sql"], pipeline: [] as string[] };
  const originalSend = res.send.bind(res);

  res.send = ((body: unknown) => {
    const record: RequestRecord = {
      id,
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      query: req.query,
      body: req.body,
      statusCode: res.statusCode,
      durationMs: Math.round((performance.now() - start) * 100) / 100,
      responseBody: truncate(responseBody(body)),
      sql: context.sql,
      pipeline: context.pipeline,
    };
    records.unshift(record);
    if (records.length > 100) records.pop();
    listeners.forEach((listener) => listener(record));
    return originalSend(body);
  }) as typeof res.send;

  requestContext.run(context, next);
}

export function addPipelineStep(req: Request, step: string) {
  const request = req as Request & { pipeline?: string[] };
  request.pipeline ??= [];
  if (request.pipeline.at(-1) !== step) request.pipeline.push(step);
  const context = requestContext.getStore();
  if (context && context.pipeline.at(-1) !== step) context.pipeline.push(step);
}
