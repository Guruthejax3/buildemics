"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Search, Sparkles } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AdminStudent = { id: string; fullName: string | null; slug: string; headline: string | null; publicConsent: boolean; isPublished: boolean; isBuildemicsResearcher: boolean };
const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function AdminPage() {
  const [token, setToken] = useState(""); const [students, setStudents] = useState<AdminStudent[]>([]);
  const [query, setQuery] = useState(""); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  const loadStudents = useCallback(async (accessToken: string, search = "") => {
    const params = new URLSearchParams(); if (search.trim()) params.set("q", search.trim());
    const response = await fetch(`${apiBase}/admin/students?${params}`, { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      throw new Error(response.status === 403 ? "This account does not have Buildemics admin access." : payload?.error?.message ?? "Could not load student profiles.");
    }
    const payload = await response.json() as { students: AdminStudent[] }; setStudents(payload.students);
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const supabase = createSupabaseBrowserClient(); const { data: { session } } = await supabase.auth.getSession();
        if (!session) { window.location.replace("/login"); return; }
        if (!active) return; setToken(session.access_token);
        const response = await fetch(`${apiBase}/admin/students`, { headers: { Authorization: `Bearer ${session.access_token}` }, cache: "no-store" });
        if (!response.ok) throw new Error(response.status === 403 ? "This account does not have Buildemics admin access." : "Could not load student profiles.");
        const payload = await response.json() as { students: AdminStudent[] };
        if (active) setStudents(payload.students);
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : "Could not load student profiles."); }
      finally { if (active) setBusy(false); }
    }
    void init(); return () => { active = false; };
  }, []);

  async function search(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); try { await loadStudents(token, query); } catch (cause) { setError(cause instanceof Error ? cause.message : "Search failed."); } }
  async function setFeatured(student: AdminStudent) {
    setError(""); setMessage("");
    try {
      const featured = !student.isBuildemicsResearcher;
      const response = await fetch(`${apiBase}/admin/students/${student.id}/researcher`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ featured }) });
      if (!response.ok) throw new Error("Could not update programme graduate status.");
      setStudents((current) => current.map((item) => item.id === student.id ? { ...item, isBuildemicsResearcher: featured } : item).sort((a, b) => Number(b.isBuildemicsResearcher) - Number(a.isBuildemicsResearcher)));
      setMessage(`${student.fullName ?? "Student"} is ${featured ? "now" : "no longer"} marked as a programme graduate.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update programme graduate status."); }
  }

  return <main className="admin-page"><header className="workspace-header"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="admin-header-actions"><ThemeToggle /><Link className="back-link" href="/dashboard"><ArrowLeft size={15} /> Student workspace</Link></div></header><div className="admin-content"><p className="eyebrow">BUILDEMICS ADMIN</p><h1>Programme graduates</h1><p className="admin-intro">Mark a profile only after the student completes a Buildemics research programme. Graduates appear first in the public directory.</p>{error && <p className="workspace-alert error" role="alert">{error}</p>}{message && <p className="workspace-alert success" role="status">{message}</p>}<form className="admin-search" onSubmit={(event) => void search(event)}><Search size={16} /><label className="sr-only" htmlFor="admin-search">Search students</label><input id="admin-search" onChange={(event) => setQuery(event.target.value)} placeholder="Search student names" value={query} /><button className="button button-primary" type="submit">Search</button></form><div className="admin-list-header"><span>STUDENT</span><span>PROFILE STATUS</span><span>GRADUATE STATUS</span></div>{busy ? <p className="admin-empty">Loading students…</p> : students.length ? students.map((student) => <article className="admin-student-row" key={student.id}><div><strong>{student.fullName || "Unnamed draft"}</strong><small>{student.headline || student.slug}</small></div><span className={`admin-profile-state ${student.isPublished && student.publicConsent ? "public" : "private"}`}>{student.isPublished && student.publicConsent ? "Published" : "Private"}</span><button aria-pressed={student.isBuildemicsResearcher} className={`admin-feature-button ${student.isBuildemicsResearcher ? "featured" : ""}`} onClick={() => void setFeatured(student)} type="button"><Sparkles size={14} />{student.isBuildemicsResearcher ? "Programme graduate" : "Mark graduate"}</button></article>) : <p className="admin-empty">No student profiles found.</p>}</div></main>;
}
