import { Router } from "express";
import { getPrismaClient } from "@buildemics/database";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin"));

adminRouter.get("/students", async (request, response) => {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  const { q } = z.object({ q: z.string().trim().max(100).optional() }).parse(request.query);
  const students = await getPrismaClient().studentProfile.findMany({
    where: q ? { fullName: { contains: q, mode: "insensitive" } } : {},
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }], take: 100,
    select: { id: true, fullName: true, slug: true, headline: true, publicConsent: true, isPublished: true, isBuildemicsResearcher: true },
  });
  response.json({ students });
});

adminRouter.patch("/students/:profileId/researcher", async (request, response, next) => {
  const { profileId } = z.object({ profileId: z.string().uuid() }).parse(request.params);
  const { featured } = z.object({ featured: z.boolean() }).parse(request.body);
  const result = await getPrismaClient().studentProfile.updateMany({ where: { id: profileId }, data: { isBuildemicsResearcher: featured } });
  if (!result.count) return next(new ApiError(404, "Student profile not found."));
  response.json({ profileId, isBuildemicsResearcher: featured });
});
