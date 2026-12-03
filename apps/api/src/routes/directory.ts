import { Router } from "express";
import { getPrismaClient } from "@buildemics/database";
import { expandDirectorySearch } from "@buildemics/shared";
import { z } from "zod";
import { ApiError } from "../utils/api-error.js";
import { env } from "../config/env.js";

async function attachProfilePhoto<T extends { profileImagePath?: string | null }>(student: T) {
  const { profileImagePath, ...publicStudent } = student;
  if (!profileImagePath || !env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return { ...publicStudent, profilePhotoUrl: null };
  const supabase = (await import("@supabase/supabase-js")).createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data } = await supabase.storage.from("student-avatars").createSignedUrl(profileImagePath, 300);
  return { ...publicStudent, profilePhotoUrl: data?.signedUrl ?? null };
}

export const directoryRouter = Router();

directoryRouter.get("/sitemap", async (_request, response) => {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  const students = await getPrismaClient().studentProfile.findMany({
    where: { publicConsent: true, isPublished: true },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, fullName: true, headline: true, updatedAt: true },
  });
  response.json({ students });
});

directoryRouter.get("/", async (request, response) => {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  const query = z.object({
    q: z.string().trim().max(100).optional(),
    interest: z.string().trim().max(80).optional(),
    skill: z.string().trim().max(80).optional(),
    project: z.string().trim().max(100).optional(),
    school: z.string().trim().max(180).optional(),
    grade: z.string().trim().max(40).optional(),
    researcher: z.enum(["true", "false"]).optional(),
  }).parse(request.query);
  const prisma = getPrismaClient();
  const searchTerms = query.q ? expandDirectorySearch(query.q) : [];
  const where = {
    publicConsent: true,
    isPublished: true,
    ...(query.researcher ? { isBuildemicsResearcher: query.researcher === "true" } : {}),
    ...(query.grade ? { grade: query.grade, gradeVisibility: "PUBLIC" as const } : {}),
    ...(query.school ? { schoolVisibility: "PUBLIC" as const, school: { contains: query.school, mode: "insensitive" as const } } : {}),
    ...(query.interest ? { OR: [
      { researchInterests: { has: query.interest } },
      { research: { some: { visibility: "PUBLIC" as const, researchArea: { contains: query.interest, mode: "insensitive" as const } } } },
    ] } : {}),
    ...(query.skill ? { skills: { some: { visibility: "PUBLIC" as const, name: { contains: query.skill, mode: "insensitive" as const } } } } : {}),
    ...(query.project ? { projects: { some: { visibility: "PUBLIC" as const, title: { contains: query.project, mode: "insensitive" as const } } } } : {}),
    ...(searchTerms.length ? {
      AND: [{ OR: searchTerms.flatMap((term) => [
        { fullName: { contains: term, mode: "insensitive" as const } },
        { headline: { contains: term, mode: "insensitive" as const } },
        { bio: { contains: term, mode: "insensitive" as const } },
        { school: { contains: term, mode: "insensitive" as const }, schoolVisibility: "PUBLIC" as const },
        { location: { contains: term, mode: "insensitive" as const }, locationVisibility: "PUBLIC" as const },
        { researchInterests: { has: term } },
        { research: { some: { visibility: "PUBLIC" as const, OR: [
          { title: { contains: term, mode: "insensitive" as const } },
          { researchArea: { contains: term, mode: "insensitive" as const } },
          { researchQuestion: { contains: term, mode: "insensitive" as const } },
        ] } } },
        { projects: { some: { visibility: "PUBLIC" as const, OR: [
          { title: { contains: term, mode: "insensitive" as const } },
          { description: { contains: term, mode: "insensitive" as const } },
        ] } } },
        { skills: { some: { visibility: "PUBLIC" as const, name: { contains: term, mode: "insensitive" as const } } } },
      ]) }],
    } : {}),
  };
  const [students, total] = await Promise.all([
    prisma.studentProfile.findMany({
      where,
      orderBy: [{ isBuildemicsResearcher: "desc" }, { publishedAt: "desc" }],
      take: 48,
      select: {
        slug: true, fullName: true, headline: true, bio: true, grade: true, gradeVisibility: true, profileImagePath: true,
        location: true, locationVisibility: true, isBuildemicsResearcher: true, researchInterests: true,
        projects: { where: { visibility: "PUBLIC" }, select: { title: true }, take: 2 },
      },
    }),
    prisma.studentProfile.count({ where }),
  ]);
  response.json({ students: await Promise.all(students.map(async ({ gradeVisibility, locationVisibility, ...student }) => ({
    ...await attachProfilePhoto(student),
    grade: gradeVisibility === "PUBLIC" ? student.grade : null,
    location: locationVisibility === "PUBLIC" ? student.location : null,
  }))), total });
});

directoryRouter.get("/:slug", async (request, response, next) => {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  const slug = z.string().min(1).max(140).parse(request.params.slug);
  const student = await getPrismaClient().studentProfile.findFirst({
    where: { slug, publicConsent: true, isPublished: true },
    select: {
      slug: true, fullName: true, headline: true, bio: true, school: true, schoolVisibility: true,
      grade: true, gradeVisibility: true, location: true, locationVisibility: true,
        profileImagePath: true, researchInterests: true, achievements: true, isBuildemicsResearcher: true,
      projects: { where: { visibility: "PUBLIC" }, orderBy: { createdAt: "desc" } },
      research: { where: { visibility: "PUBLIC" }, orderBy: { createdAt: "desc" } },
      skills: { where: { visibility: "PUBLIC" }, orderBy: { name: "asc" } },
    },
  });
  if (!student) return next(new ApiError(404, "This published student profile could not be found."));
  const { schoolVisibility, gradeVisibility, locationVisibility, ...publicProfile } = student;
  response.json({ student: {
    ...await attachProfilePhoto(publicProfile),
    school: schoolVisibility === "PUBLIC" ? student.school : null,
    grade: gradeVisibility === "PUBLIC" ? student.grade : null,
    location: locationVisibility === "PUBLIC" ? student.location : null,
  } });
});
