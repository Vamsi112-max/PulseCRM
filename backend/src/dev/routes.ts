import { Router, Request, Response } from "express";
import { clearRecords, getRecords, subscribe } from "../middleware/inspect.js";
import { getSchema, getTables } from "./service.js";
import { asyncHandler } from "../middleware/async.js";

export const devRouter = Router();

const endpoints = [
  ["POST","/companies","Create a company"],["GET","/companies","List companies"],
  ["GET","/companies/:id","Get company"],["PUT","/companies/:id","Update company"],["DELETE","/companies/:id","Delete company"],
  ["POST","/contacts","Create contact"],["GET","/contacts","List/search contacts"],["GET","/contacts/:id","Get contact"],
  ["PUT","/contacts/:id","Update contact"],["DELETE","/contacts/:id","Delete contact"],
  ["POST","/deals","Create deal"],["GET","/deals","List/filter deals"],["GET","/deals/:id","Get deal with activity"],
  ["PATCH","/deals/:id/stage","Move deal stage"],["DELETE","/deals/:id","Delete deal"],
  ["POST","/deals/:id/activities","Add activity"],["GET","/deals/:id/activities","List activities"],
  ["GET","/insights/pipeline","Pipeline totals"],["GET","/insights/stale-deals","Stale deals"],["GET","/insights/win-rate","Win rate"],
].map(([method,path,description]) => ({ method, path, description }));

devRouter.get("/requests", (_req, res) => res.json(getRecords()));
devRouter.get("/requests/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.flushHeaders();
  const send = (record: unknown) => res.write(`data: ${JSON.stringify(record)}\n\n`);
  const unsubscribe = subscribe(send);
  req.on("close", unsubscribe);
});
devRouter.get("/endpoints", (_req, res) => res.json(endpoints));
devRouter.get("/schema", asyncHandler(async (_req, res) => res.json(await getSchema())));
devRouter.get("/tables", asyncHandler(async (_req, res) => res.json(await getTables())));
devRouter.delete("/requests", (_req, res) => { clearRecords(); res.status(204).send(); });
