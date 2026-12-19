import cors from "cors";
import express from "express";
import { businessRouter } from "./routes/business.js";
import { devRouter } from "./dev/routes.js";
import { inspectMiddleware } from "./middleware/inspect.js";
import { errorHandler } from "./middleware/errors.js";

export const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());
app.use(inspectMiddleware);
app.use(businessRouter);
app.use("/dev", devRouter);
app.use(errorHandler);
