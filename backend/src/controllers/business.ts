import { Request, Response } from "express";
import { z } from "zod";
import { companies, contacts, deals, activities } from "../services/business.js";
import { pipeline, staleDeals, winRate } from "../services/insights.js";
import { companySchema, contactSchema, dealSchema, stageSchema, activitySchema, uuid } from "../schemas/schemas.js";
import { addPipelineStep } from "../middleware/inspect.js";

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  return schema.parse(value);
}

export async function createCompany(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const input = parse(companySchema, req.body);
  const result = await companies.create(input);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response");
  res.status(201).json(result);
}

export async function listCompanies(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await companies.list(); addPipelineStep(req, "SQL"); addPipelineStep(req, "Response");
  res.json(result);
}

export async function getCompany(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const id = parse(uuid, req.params.id); const result = await companies.get(id);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function updateCompany(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const id = parse(uuid, req.params.id); const input = parse(companySchema, req.body);
  const result = await companies.update(id, input);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function deleteCompany(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  await companies.remove(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(204).send();
}

export async function createContact(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await contacts.create(parse(contactSchema, req.body));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(201).json(result);
}

export async function listContacts(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await contacts.list(
    req.query.company_id ? parse(uuid, req.query.company_id) : undefined,
    typeof req.query.search === "string" ? req.query.search : undefined,
  );
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function getContact(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await contacts.get(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function updateContact(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await contacts.update(parse(uuid, req.params.id), parse(contactSchema, req.body));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function deleteContact(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  await contacts.remove(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(204).send();
}

export async function createDeal(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await deals.create(parse(dealSchema, req.body));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(201).json(result);
}

export async function listDeals(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const query = z.object({
    stage: z.enum(["lead","qualified","proposal","won","lost"]).optional(),
    min_value: z.coerce.number().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }).parse(req.query);
  const result = await deals.list(query.stage, query.min_value, query.page, query.limit);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function getDeal(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await deals.get(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function moveDealStage(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const id = parse(uuid, req.params.id); const { stage } = parse(stageSchema, req.body);
  const result = await deals.moveStage(id, stage);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function deleteDeal(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  await deals.remove(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(204).send();
}

export async function createActivity(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await activities.create(parse(uuid, req.params.id), parse(activitySchema, req.body));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.status(201).json(result);
}

export async function listActivities(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await activities.list(parse(uuid, req.params.id));
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function getPipeline(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await pipeline(); addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function getStale(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Validation"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const days = z.coerce.number().int().min(1).default(7).parse(req.query.days);
  const result = await staleDeals(days);
  addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}

export async function getWinRate(req: Request, res: Response) {
  addPipelineStep(req, "Route"); addPipelineStep(req, "Controller"); addPipelineStep(req, "Service");
  const result = await winRate(); addPipelineStep(req, "SQL"); addPipelineStep(req, "Response"); res.json(result);
}
