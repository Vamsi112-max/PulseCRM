import { Router } from "express";
import * as c from "../controllers/business.js";
import { asyncHandler } from "../middleware/async.js";

export const businessRouter = Router();

businessRouter.post("/companies", asyncHandler(c.createCompany));
businessRouter.get("/companies", asyncHandler(c.listCompanies));
businessRouter.get("/companies/:id", asyncHandler(c.getCompany));
businessRouter.put("/companies/:id", asyncHandler(c.updateCompany));
businessRouter.delete("/companies/:id", asyncHandler(c.deleteCompany));

businessRouter.post("/contacts", asyncHandler(c.createContact));
businessRouter.get("/contacts", asyncHandler(c.listContacts));
businessRouter.get("/contacts/:id", asyncHandler(c.getContact));
businessRouter.put("/contacts/:id", asyncHandler(c.updateContact));
businessRouter.delete("/contacts/:id", asyncHandler(c.deleteContact));

businessRouter.post("/deals", asyncHandler(c.createDeal));
businessRouter.get("/deals", asyncHandler(c.listDeals));
businessRouter.get("/deals/:id", asyncHandler(c.getDeal));
businessRouter.patch("/deals/:id/stage", asyncHandler(c.moveDealStage));
businessRouter.delete("/deals/:id", asyncHandler(c.deleteDeal));

businessRouter.post("/deals/:id/activities", asyncHandler(c.createActivity));
businessRouter.get("/deals/:id/activities", asyncHandler(c.listActivities));

businessRouter.get("/insights/pipeline", asyncHandler(c.getPipeline));
businessRouter.get("/insights/stale-deals", asyncHandler(c.getStale));
businessRouter.get("/insights/win-rate", asyncHandler(c.getWinRate));
