import { Router } from "express";
import { HealthResponseSchema } from "@buildemics/shared";

export const healthRouter = Router();

healthRouter.get("/", (_request, response) => {
  const health = HealthResponseSchema.parse({
    status: "ok",
    service: "buildemics-api",
    timestamp: new Date().toISOString(),
  });
  response.json(health);
});
