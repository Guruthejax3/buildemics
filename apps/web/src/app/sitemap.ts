import type { MetadataRoute } from "next";

type Student = { slug: string; updatedAt: string };
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [{ url: base, changeFrequency: "daily", priority: 1 }];
  try {
    const api = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    const response = await fetch(`${api}/directory/sitemap`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json() as { students?: Student[] };
      for (const student of data.students ?? []) entries.push({ url: `${base}/students/${student.slug}`, lastModified: student.updatedAt, changeFrequency: "weekly", priority: 0.7 });
    }
  } catch { /* Keep the home page crawlable while the API is unavailable. */ }
  return entries;
}
