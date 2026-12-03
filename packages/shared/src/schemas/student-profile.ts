import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();

export const StudentProfileDraftSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  headline: optionalText(180),
  bio: optionalText(3000),
  school: optionalText(180),
  grade: optionalText(40),
  location: optionalText(160),
  profileImagePath: z.string().trim().min(1).max(400).nullable().optional(),
  researchInterests: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  achievements: z.array(z.string().trim().min(1).max(300)).max(50).optional(),
  schoolVisibility: z.enum(["PRIVATE", "PUBLIC"]).optional(),
  gradeVisibility: z.enum(["PRIVATE", "PUBLIC"]).optional(),
  locationVisibility: z.enum(["PRIVATE", "PUBLIC"]).optional(),
});

export type StudentProfileDraft = z.infer<typeof StudentProfileDraftSchema>;
