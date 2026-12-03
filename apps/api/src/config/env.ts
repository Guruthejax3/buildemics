import dotenv from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

dotenv.config({ path: resolve(process.cwd(), "../../.env") });

const EnvironmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().default("http://localhost:3000").transform((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean)).pipe(z.array(z.url()).min(1)),
  SUPABASE_URL: z.preprocess((value) => (value === "" ? undefined : value), z.url().optional()),
  SUPABASE_PUBLISHABLE_KEY: z.preprocess((value) => (value === "" ? undefined : value), z.string().min(1).optional()),
  OPENAI_API_KEY: z.preprocess((value) => (value === "" ? undefined : value), z.string().min(1).optional()),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
});

const parsed = EnvironmentSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid API environment: ${parsed.error.message}`);
}

export const env = parsed.data;
