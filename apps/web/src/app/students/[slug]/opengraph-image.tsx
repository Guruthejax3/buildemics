import { ImageResponse } from "next/og";

import { SAMPLE_STUDENTS } from "../../../lib/sample-students";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type PublicStudent = { slug: string; fullName: string | null; headline: string | null; bio: string | null; researchInterests: string[] };

async function getStudent(slug: string): Promise<PublicStudent | null> {
  try {
    const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    const response = await fetch(`${base}/directory/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json() as { student?: PublicStudent };
      if (data.student) return data.student;
    }
  } catch { /* Sample profiles still get a generated preview during local demos. */ }
  return SAMPLE_STUDENTS.find((student) => student.slug === slug) ?? null;
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const student = await getStudent(slug);
  const name = student?.fullName || "Student Researcher";
  const headline = student?.headline || "Student researcher and builder";
  const topics = student?.researchInterests?.slice(0, 3).join("  ·  ") || "Research · Projects · Ideas";

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "62px 72px", color: "#252829", background: "linear-gradient(130deg,#f1f5f6 0%,#ffffff 62%,#f4f2ff 100%)", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#5c1fd0", fontSize: 24, fontWeight: 700 }}>
        <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(140deg,#ba8cee,#5c1fd0)" }} />
        BUILDEMICS <span style={{ color: "#77717f", fontSize: 18, fontWeight: 500 }}>STUDENT DIRECTORY</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 1020 }}>
        <div style={{ color: "#6a35c4", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>STUDENT RESEARCHER</div>
        <div style={{ color: "#252829", fontSize: 68, fontWeight: 700, letterSpacing: -3, lineHeight: 1.08 }}>{name}</div>
        <div style={{ color: "#554f5e", fontSize: 32, lineHeight: 1.28 }}>{headline}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "#69636f", fontSize: 19 }}>
        <span>{topics}</span><span style={{ color: "#6a35c4", fontWeight: 700 }}>buildemics.com</span>
      </div>
    </div>,
    { ...size },
  );
}
