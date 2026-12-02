import { NextResponse } from "next/server";

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  let profiles = "";
  try {
    const api = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    const response = await fetch(`${api}/directory/sitemap`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json() as { students?: { slug: string; fullName: string | null; headline: string | null }[] };
      profiles = (data.students ?? []).map((student) => `- [${student.fullName ?? "Student"}](${base}/students/${student.slug})${student.headline ? `: ${student.headline}` : ""}`).join("\n");
    }
  } catch { /* Profiles are omitted if the directory service is unavailable. */ }
  const body = `# Buildemics\n\n> Young Minds. Real Research. Lasting Impact. One to one with PhD researchers, grades 6 to 12.\n\nBuildemics is a student-owned directory for grades 6–12. Students share research interests, projects, and profile details only after reviewing the content and enabling public directory consent.\n\n## Directory\n\n- [Browse students](${base}/)\n${profiles || "\nNo public student profiles are currently available.\n"}\n\n## Privacy\n\nOnly published profiles with active consent are listed. Student email addresses and uploaded documents are private.\n`;
  return new NextResponse(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
