import { Router } from "express";
import { getPrismaClient } from "@buildemics/database";
import { StudentProfileDraftSchema } from "@buildemics/shared";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { generateStudentProfile } from "../services/profile-generation.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);

function makeSlug(value: string) {
  const normalized = value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
  return normalized || "student";
}

export async function getOrCreateProfile(authId: string, email: string | null) {
  if (!email) throw new ApiError(400, "Your account needs an email address before a profile can be created.");
  const prisma = getPrismaClient();
  const user = await prisma.user.upsert({
    where: { authId },
    create: { authId, email, profile: { create: { slug: `student-${authId}` } } },
    update: { email },
    include: { profile: true },
  });
  if (user.profile) return user.profile;
  return prisma.studentProfile.create({ data: { userId: user.id, slug: `student-${authId}` } });
}

profileRouter.get("/", async (request, response) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const prisma = getPrismaClient();
  const [projects, research, skills] = await Promise.all([
    prisma.project.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "desc" } }),
    prisma.research.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "desc" } }),
    prisma.skill.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "desc" } }),
  ]);
  const [documents, generations] = await Promise.all([
    prisma.document.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "desc" }, select: { id: true, fileName: true, processingStatus: true, createdAt: true } }),
    prisma.aIGeneration.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, model: true, processingStatus: true, createdAt: true } }),
  ]);
  response.json({ profile, projects, research, skills, documents, generations });
});

profileRouter.post("/generate", async (request, response) => {
  const { storagePath, fileName } = z.object({
    storagePath: z.string().min(1).max(400), fileName: z.string().trim().min(1).max(200).endsWith(".pdf", { message: "Only PDF files are supported." }),
  }).parse(request.body);
  if (!storagePath.startsWith(`${request.auth!.userId}/`) || storagePath.includes("..")) {
    throw new ApiError(403, "You can only process a document from your private account folder.");
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw new ApiError(503, "Private document storage is not configured yet.");
  const token = request.header("authorization")?.replace(/^Bearer\s+/i, "");
  const supabase = (await import("@supabase/supabase-js")).createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: file, error: storageError } = await supabase.storage.from("student-documents").download(storagePath);
  if (storageError || !file) throw new ApiError(404, "That private document could not be found.");
  if (file.size > 5 * 1024 * 1024) throw new ApiError(413, "PDF files must be 5 MB or smaller.");
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(buffer.slice(0, 5)) !== "%PDF-") throw new ApiError(415, "The selected file is not a valid PDF.");
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const prisma = getPrismaClient();
  const document = await prisma.document.create({ data: {
    profileId: profile.id, storagePath, fileName, fileType: "application/pdf", processingStatus: "PROCESSING",
  } });
  const generation = await prisma.aIGeneration.create({ data: {
    profileId: profile.id, documentId: document.id, model: env.OPENAI_MODEL, generatedContent: {}, processingStatus: "PROCESSING",
  } });
  try {
    const generatedContent = await generateStudentProfile(fileName, buffer);
    const serializableContent = JSON.parse(JSON.stringify(generatedContent));
    await prisma.$transaction([
      prisma.document.update({ where: { id: document.id }, data: { processingStatus: "COMPLETED" } }),
      prisma.aIGeneration.update({ where: { id: generation.id }, data: { generatedContent: serializableContent, processingStatus: "COMPLETED" } }),
    ]);
    response.json({ generationId: generation.id, draft: generatedContent, savedToProfile: false });
  } catch (error) {
    await prisma.$transaction([
      prisma.document.update({ where: { id: document.id }, data: { processingStatus: "FAILED" } }),
      prisma.aIGeneration.update({ where: { id: generation.id }, data: {
        processingStatus: "FAILED", errorInformation: error instanceof ApiError ? error.message : "Profile generation failed.",
      } }),
    ]);
    throw error;
  }
});

profileRouter.delete("/documents/:documentId", async (request, response, next) => {
  const { documentId } = z.object({ documentId: z.string().uuid() }).parse(request.params);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const prisma = getPrismaClient();
  const document = await prisma.document.findFirst({ where: { id: documentId, profileId: profile.id } });
  if (!document) return next(new ApiError(404, "Document not found."));
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw new ApiError(503, "Private document storage is not configured yet.");
  const token = request.header("authorization")?.replace(/^Bearer\s+/i, "");
  const supabase = (await import("@supabase/supabase-js")).createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error: storageError } = await supabase.storage.from("student-documents").remove([document.storagePath]);
  if (storageError) throw new ApiError(502, "The private file could not be removed from storage.");
  await prisma.document.delete({ where: { id: document.id } });
  response.status(204).end();
});

profileRouter.delete("/generations/:generationId", async (request, response, next) => {
  const { generationId } = z.object({ generationId: z.string().uuid() }).parse(request.params);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const result = await getPrismaClient().aIGeneration.deleteMany({ where: { id: generationId, profileId: profile.id } });
  if (!result.count) return next(new ApiError(404, "AI draft history item not found."));
  response.status(204).end();
});

profileRouter.patch("/", async (request, response) => {
  const changes = StudentProfileDraftSchema.parse(request.body);
  if (changes.profileImagePath && (!changes.profileImagePath.startsWith(`${request.auth!.userId}/`) || changes.profileImagePath.includes(".."))) {
    throw new ApiError(403, "You can only use a profile photo from your own account folder.");
  }
  const current = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const normalized = { ...changes };
  const name = changes.fullName?.trim();
  if (name && !current.isPublished) {
    let slug = makeSlug(name);
    if (slug !== current.slug) {
      const existing = await getPrismaClient().studentProfile.findUnique({ where: { slug }, select: { id: true } });
      if (existing && existing.id !== current.id) slug = `${slug}-${current.id.slice(0, 6)}`;
      Object.assign(normalized, { slug });
    }
  }
  const profile = await getPrismaClient().studentProfile.update({ where: { id: current.id }, data: {
    ...normalized, reviewedAt: null, isPublished: false, publishedAt: null,
  } });
  response.json({ profile });
});

profileRouter.patch("/consent", async (request, response) => {
  const { consent } = z.object({ consent: z.boolean() }).parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const updated = await getPrismaClient().$transaction(async (tx) => {
    const result = await tx.studentProfile.update({
      where: { id: profile.id },
      data: { publicConsent: consent, ...(consent ? {} : { isPublished: false, publishedAt: null }) },
    });
    if (profile.publicConsent !== consent) await tx.consentHistory.create({
      data: { userId: profile.userId, previousConsentState: profile.publicConsent, newConsentState: consent },
    });
    return result;
  });
  response.json({ profile: updated });
});

profileRouter.post("/review", async (request, response) => {
  const { confirmed } = z.object({ confirmed: z.literal(true) }).parse(request.body);
  void confirmed;
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const reviewed = await getPrismaClient().studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: new Date() } });
  response.json({ profile: reviewed });
});

profileRouter.post("/publish", async (request, response, next) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  if (!profile.publicConsent) return next(new ApiError(400, "Choose to show your profile in the public directory before publishing."));
  if (!profile.reviewedAt) return next(new ApiError(400, "Review and confirm your profile before publishing."));
  if (!profile.fullName?.trim() || !profile.headline?.trim() || !profile.bio?.trim() || profile.researchInterests.length === 0) {
    return next(new ApiError(400, "Add your name, headline, bio, and at least one research interest before publishing."));
  }
  const published = await getPrismaClient().studentProfile.update({
    where: { id: profile.id }, data: { isPublished: true, publishedAt: new Date() },
  });
  response.json({ profile: published });
});

profileRouter.post("/unpublish", async (request, response) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const updated = await getPrismaClient().studentProfile.update({
    where: { id: profile.id }, data: { isPublished: false, publishedAt: null },
  });
  response.json({ profile: updated });
});

const ProjectInputSchema = z.object({
  title: z.string().trim().min(1).max(140), description: z.string().trim().max(3000).nullable().optional(),
  projectType: z.string().trim().max(80).nullable().optional(), technologies: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  githubUrl: z.url().refine((value) => /^https?:\/\//i.test(value), "A public HTTP or HTTPS URL is required.").nullable().optional(),
  demoUrl: z.url().refine((value) => /^https?:\/\//i.test(value), "A public HTTP or HTTPS URL is required.").nullable().optional(),
  projectUrl: z.url().refine((value) => /^https?:\/\//i.test(value), "A public HTTP or HTTPS URL is required.").nullable().optional(),
  visibility: z.enum(["PRIVATE", "PUBLIC"]).default("PRIVATE"),
});

profileRouter.post("/projects", async (request, response) => {
  const input = ProjectInputSchema.parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const project = await getPrismaClient().$transaction(async (tx) => {
    const created = await tx.project.create({ data: { ...input, profileId: profile.id } });
    await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return created;
  });
  response.status(201).json({ project });
});

profileRouter.patch("/projects/:projectId", async (request, response, next) => {
  const input = ProjectInputSchema.partial().parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { projectId } = z.object({ projectId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const updated = await tx.project.updateMany({ where: { id: projectId, profileId: profile.id }, data: input });
    if (updated.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return updated;
  });
  if (!result.count) return next(new ApiError(404, "Project not found."));
  response.json({ ok: true });
});

profileRouter.delete("/projects/:projectId", async (request, response, next) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { projectId } = z.object({ projectId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const deleted = await tx.project.deleteMany({ where: { id: projectId, profileId: profile.id } });
    if (deleted.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return deleted;
  });
  if (!result.count) return next(new ApiError(404, "Project not found."));
  response.status(204).end();
});

const SkillInputSchema = z.object({
  name: z.string().trim().min(1).max(80), category: z.string().trim().max(80).nullable().optional(),
  proficiency: z.string().trim().max(40).nullable().optional(), visibility: z.enum(["PRIVATE", "PUBLIC"]).default("PRIVATE"),
});

profileRouter.post("/skills", async (request, response) => {
  const input = SkillInputSchema.parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const skill = await getPrismaClient().$transaction(async (tx) => {
    const saved = await tx.skill.upsert({
      where: { profileId_name: { profileId: profile.id, name: input.name } },
      create: { ...input, profileId: profile.id }, update: input,
    });
    await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return saved;
  });
  response.status(201).json({ skill });
});

profileRouter.patch("/skills/:skillId", async (request, response, next) => {
  const input = SkillInputSchema.partial().parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { skillId } = z.object({ skillId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const updated = await tx.skill.updateMany({ where: { id: skillId, profileId: profile.id }, data: input });
    if (updated.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return updated;
  });
  if (!result.count) return next(new ApiError(404, "Skill not found."));
  response.json({ ok: true });
});

profileRouter.delete("/skills/:skillId", async (request, response, next) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { skillId } = z.object({ skillId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const deleted = await tx.skill.deleteMany({ where: { id: skillId, profileId: profile.id } });
    if (deleted.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return deleted;
  });
  if (!result.count) return next(new ApiError(404, "Skill not found."));
  response.status(204).end();
});

const ResearchInputSchema = z.object({
  title: z.string().trim().min(1).max(180), researchArea: z.string().trim().max(120).nullable().optional(),
  researchQuestion: z.string().trim().max(500).nullable().optional(), abstract: z.string().trim().max(5000).nullable().optional(),
  methodology: z.string().trim().max(5000).nullable().optional(), findings: z.string().trim().max(5000).nullable().optional(),
  publicationUrl: z.url().refine((value) => /^https?:\/\//i.test(value), "A public HTTP or HTTPS URL is required.").nullable().optional(), visibility: z.enum(["PRIVATE", "PUBLIC"]).default("PRIVATE"),
});

profileRouter.post("/research", async (request, response) => {
  const input = ResearchInputSchema.parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const research = await getPrismaClient().$transaction(async (tx) => {
    const created = await tx.research.create({ data: { ...input, profileId: profile.id } });
    await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return created;
  });
  response.status(201).json({ research });
});

profileRouter.patch("/research/:researchId", async (request, response, next) => {
  const input = ResearchInputSchema.partial().parse(request.body);
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { researchId } = z.object({ researchId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const updated = await tx.research.updateMany({ where: { id: researchId, profileId: profile.id }, data: input });
    if (updated.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return updated;
  });
  if (!result.count) return next(new ApiError(404, "Research item not found."));
  response.json({ ok: true });
});

profileRouter.delete("/research/:researchId", async (request, response, next) => {
  const profile = await getOrCreateProfile(request.auth!.userId, request.auth!.email);
  const { researchId } = z.object({ researchId: z.string().uuid() }).parse(request.params);
  const result = await getPrismaClient().$transaction(async (tx) => {
    const deleted = await tx.research.deleteMany({ where: { id: researchId, profileId: profile.id } });
    if (deleted.count) await tx.studentProfile.update({ where: { id: profile.id }, data: { reviewedAt: null, isPublished: false, publishedAt: null } });
    return deleted;
  });
  if (!result.count) return next(new ApiError(404, "Research item not found."));
  response.status(204).end();
});
