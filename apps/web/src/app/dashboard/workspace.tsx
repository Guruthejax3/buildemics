"use client";

import Link from "next/link";
import { type CSSProperties, FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, ExternalLink, Eye, FileText, FlaskConical, LogOut, Plus, Save, Sparkles, Trash2, Upload, X } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Visibility = "PRIVATE" | "PUBLIC";
type Project = { id: string; title: string; description: string | null; projectUrl: string | null; visibility: Visibility };
type Skill = { id: string; name: string; category: string | null; visibility: Visibility };
type Research = { id: string; title: string; researchArea: string | null; researchQuestion: string | null; abstract: string | null; publicationUrl: string | null; visibility: Visibility };
type PrivateDocument = { id: string; fileName: string; processingStatus: string; createdAt: string };
type Generation = { id: string; model: string; processingStatus: string; createdAt: string };
type Profile = {
  id: string; slug: string; fullName: string | null; headline: string | null; bio: string | null; school: string | null;
  profileImagePath: string | null;
  grade: string | null; location: string | null; researchInterests: string[]; schoolVisibility: Visibility;
  achievements: string[];
  gradeVisibility: Visibility; locationVisibility: Visibility; publicConsent: boolean; isPublished: boolean; reviewedAt: string | null;
};
type ProfileDraft = Omit<Partial<Profile>, "researchInterests" | "achievements"> & { researchInterests?: string; achievements?: string };
type Workspace = { profile: Profile; projects: Project[]; skills: Skill[]; research: Research[]; documents: PrivateDocument[]; generations: Generation[] };
type GeneratedDraft = {
  fullName: string | null; headline: string | null; bio: string | null; school: string | null; grade: string | null; location: string | null;
  researchInterests: string[]; skills: { name: string; category: string | null }[];
  projects: { title: string; description: string | null; projectUrl: string | null; technologies: string[] }[];
  achievements: string[]; publications: { title: string; url: string | null }[];
};

function toDraft(profile: Profile): ProfileDraft {
  return { ...profile, researchInterests: profile.researchInterests.join(", "), achievements: profile.achievements.join("\n") };
}

function profileDraftSnapshot(draft: ProfileDraft) {
  return JSON.stringify({
    fullName: draft.fullName ?? "", headline: draft.headline ?? "", bio: draft.bio ?? "",
    school: draft.school ?? "", grade: draft.grade ?? "", location: draft.location ?? "",
    researchInterests: (draft.researchInterests ?? "").split(",").map((item) => item.trim()).filter(Boolean),
    achievements: (draft.achievements ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
    profileImagePath: draft.profileImagePath ?? null,
    schoolVisibility: draft.schoolVisibility, gradeVisibility: draft.gradeVisibility, locationVisibility: draft.locationVisibility,
  });
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type DashboardSection = "profile" | "projects" | "research" | "sharing";
const sectionNavigation: { id: DashboardSection; label: string; icon: typeof FileText }[] = [
  { id: "profile", label: "Profile details", icon: FileText },
  { id: "projects", label: "Projects & skills", icon: Sparkles },
  { id: "research", label: "Research", icon: FlaskConical },
  { id: "sharing", label: "Sharing & privacy", icon: Eye },
];

function withTimeout<T>(promise: Promise<T>, milliseconds: number, message: string) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(message)), milliseconds);
    }),
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

export default function DashboardWorkspace({ section }: { section: DashboardSection }) {
  const router = useRouter();
  const [sessionToken, setSessionToken] = useState(""); const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [draft, setDraft] = useState<ProfileDraft>({}); const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const [aiBusy, setAiBusy] = useState(false); const [aiDraft, setAiDraft] = useState<GeneratedDraft | null>(null);
  const [aiProcessingConsent, setAiProcessingConsent] = useState(false);
  const [projectTitle, setProjectTitle] = useState(""); const [projectUrl, setProjectUrl] = useState("");
  const [skillName, setSkillName] = useState("");
  const [researchTitle, setResearchTitle] = useState(""); const [researchArea, setResearchArea] = useState("");
  const [researchQuestion, setResearchQuestion] = useState(""); const [researchAbstract, setResearchAbstract] = useState("");
  const [reviewChecked, setReviewChecked] = useState(false);
  const [sharingBusy, setSharingBusy] = useState(false); const [reviewBusy, setReviewBusy] = useState(false); const [publishing, setPublishing] = useState(false);
  const [sharingError, setSharingError] = useState(""); const [sharingMessage, setSharingMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(""); const [avatarBusy, setAvatarBusy] = useState(false);

  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const supabase = createSupabaseBrowserClient();
    const currentSession = await supabase.auth.getSession();
    let token = currentSession.data.session?.access_token ?? sessionToken;
    if (!token) throw new Error("Your sign-in has expired. Sign in again to continue.");
    const request = (accessToken: string) => fetch(`${API_URL}${path}`, { ...init, headers: { "Content-Type": "application/json", ...init.headers, Authorization: `Bearer ${accessToken}` } });
    let response = await request(token);
    if (response.status === 401) {
      const refreshed = await supabase.auth.refreshSession();
      token = refreshed.data.session?.access_token ?? "";
      if (refreshed.error || !token) {
        await supabase.auth.signOut();
        window.location.assign("/login?reason=expired");
        throw new Error("Your sign-in expired. Sign in again to continue.");
      }
      setSessionToken(token);
      response = await request(token);
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.assign("/login?reason=expired");
        throw new Error("Your sign-in expired. Sign in again to continue.");
      }
    } else if (token !== sessionToken) setSessionToken(token);
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      throw new Error(payload?.error?.message ?? `Request failed (${response.status}).`);
    }
    return response.status === 204 ? null : response.json() as Promise<unknown>;
  }, [sessionToken]);

  const refresh = useCallback(async () => {
    const data = await api("/me/profile", { cache: "no-store" }) as Workspace;
    setWorkspace(data); setDraft(toDraft(data.profile)); setProjectTitle(""); setProjectUrl("");
    if (data.profile.profileImagePath) {
      const supabase = createSupabaseBrowserClient();
      const { data: signedPhoto } = await supabase.storage.from("student-avatars").createSignedUrl(data.profile.profileImagePath, 3600);
      setAvatarUrl(signedPhoto?.signedUrl ?? "");
    } else setAvatarUrl("");
  }, [api]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: { session } } = await withTimeout(
          supabase.auth.getSession(),
          10_000,
          "Checking your sign-in took too long. Please try again.",
        );
        if (!session) { window.location.replace("/login"); return; }
        if (!active) return;
        setIsAdmin(session.user.app_metadata?.role === "admin");
        setSessionToken(session.access_token);
        let response = await withTimeout(
          fetch(`${API_URL}/me/profile`, { headers: { Authorization: `Bearer ${session.access_token}` }, cache: "no-store" }),
          15_000,
          "Your workspace is taking too long to load. Check your connection and try again.",
        );
        if (response.status === 401) {
          const refreshed = await supabase.auth.refreshSession();
          const refreshedToken = refreshed.data.session?.access_token;
          if (refreshed.error || !refreshedToken) throw new Error("Your sign-in expired. Sign in again to continue.");
          setSessionToken(refreshedToken);
          response = await fetch(`${API_URL}/me/profile`, { headers: { Authorization: `Bearer ${refreshedToken}` }, cache: "no-store" });
        }
        if (!response.ok) throw new Error(response.status === 401 ? "Your sign-in expired. Sign in again to continue." : response.status === 503 ? "Connect Supabase and the database to use your workspace." : "Could not load your profile.");
        const data = await withTimeout(response.json() as Promise<Workspace>, 10_000, "Your profile response took too long. Please try again.");
        if (!active) return;
        setWorkspace(data); setDraft(toDraft(data.profile));
        if (data.profile.profileImagePath) {
          const { data: signedPhoto } = await createSupabaseBrowserClient().storage.from("student-avatars").createSignedUrl(data.profile.profileImagePath, 3600);
          setAvatarUrl(signedPhoto?.signedUrl ?? "");
        }
        if (!data.profile.fullName && typeof session.user.user_metadata?.full_name === "string") setDraft({ ...toDraft(data.profile), fullName: session.user.user_metadata.full_name });
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : "Unable to load your workspace."); }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const data = await api("/me/profile", { method: "PATCH", body: JSON.stringify({
        fullName: draft.fullName, headline: draft.headline, bio: draft.bio, school: draft.school, grade: draft.grade,
        location: draft.location, profileImagePath: draft.profileImagePath, researchInterests: (draft.researchInterests ?? "").split(",").map((item) => item.trim()).filter(Boolean),
        achievements: (draft.achievements ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
        schoolVisibility: draft.schoolVisibility, gradeVisibility: draft.gradeVisibility, locationVisibility: draft.locationVisibility,
      }) }) as { profile: Profile };
      setWorkspace((current) => current ? { ...current, profile: data.profile } : current); setDraft(toDraft(data.profile));
      setMessage("Draft saved. Review it again before you publish changes."); setReviewChecked(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save your profile."); }
    finally { setSaving(false); }
  }

  async function uploadProfilePhoto(file: File | undefined) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) { setError("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > 3 * 1024 * 1024) { setError("Profile photos must be 3 MB or smaller."); return; }
    setAvatarBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Your sign-in has expired. Sign in again to add a photo.");
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("student-avatars").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`);
      const saved = await api("/me/profile", { method: "PATCH", body: JSON.stringify({ profileImagePath: path }) }) as { profile: Profile };
      setWorkspace((current) => current ? { ...current, profile: saved.profile } : current);
      setDraft(toDraft(saved.profile));
      const { data: signedPhoto } = await supabase.storage.from("student-avatars").createSignedUrl(path, 3600);
      setAvatarUrl(signedPhoto?.signedUrl ?? URL.createObjectURL(file));
      setReviewChecked(false);
      setMessage("Profile photo saved. It will appear publicly only while your profile is published.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not upload the profile photo."); }
    finally { setAvatarBusy(false); }
  }

  async function removeProfilePhoto() {
    const path = workspace?.profile.profileImagePath;
    if (!path) return;
    setAvatarBusy(true); setError(""); setMessage("");
    try {
      const saved = await api("/me/profile", { method: "PATCH", body: JSON.stringify({ profileImagePath: null }) }) as { profile: Profile };
      await createSupabaseBrowserClient().storage.from("student-avatars").remove([path]);
      setWorkspace((current) => current ? { ...current, profile: saved.profile } : current);
      setDraft(toDraft(saved.profile)); setAvatarUrl(""); setReviewChecked(false);
      setMessage("Profile photo removed.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not remove the profile photo."); }
    finally { setAvatarBusy(false); }
  }

  async function updateConsent(consent: boolean) {
    setSharingBusy(true); setSharingError(""); setSharingMessage(""); setError(""); setMessage("");
    try {
      const data = await api("/me/profile/consent", { method: "PATCH", body: JSON.stringify({ consent }) }) as { profile: Profile };
      setWorkspace((current) => current ? { ...current, profile: data.profile } : current);
      setDraft(toDraft(data.profile));
      setSharingMessage(consent ? "Directory sharing is on. Confirm your review, then publish." : "Sharing is off. Your profile is private.");
      setReviewChecked(false);
    } catch (cause) {
      setSharingError(cause instanceof Error ? cause.message : "Could not update sharing preferences.");
    } finally { setSharingBusy(false); }
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    try { await api("/me/profile/projects", { method: "POST", body: JSON.stringify({ title: projectTitle, projectUrl: projectUrl || undefined, visibility: "PRIVATE" }) }); await refresh(); setMessage("Project saved as private. You can make it public in a later edit."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save project."); }
  }

  async function generateFromResume(file: File | undefined) {
    if (!file) return;
    setError(""); setMessage(""); setAiDraft(null);
    if (!aiProcessingConsent) { setError("Please confirm that you want the selected PDF sent to OpenAI for draft generation."); return; }
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) { setError("Choose a PDF file."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("PDF files must be 5 MB or smaller."); return; }
    setAiBusy(true);
    const supabase = createSupabaseBrowserClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { window.location.assign("/login"); return; }
    setSessionToken(session.access_token);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-100);
    const storagePath = `${session.user.id}/${crypto.randomUUID()}-${safeName}`;
    try {
      const { error: uploadError } = await supabase.storage.from("student-documents").upload(storagePath, file, { contentType: "application/pdf", upsert: false });
      if (uploadError) throw new Error(`Private upload failed: ${uploadError.message}`);
      const payload = await api("/me/profile/generate", { method: "POST", body: JSON.stringify({ storagePath, fileName: file.name }) }) as { draft?: GeneratedDraft };
      if (!payload.draft) throw new Error("Could not create a draft from this PDF.");
      setAiDraft(payload.draft); setMessage("Draft suggestions are ready. Review each field before adding anything to your profile.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not process the document."); }
    finally { setAiBusy(false); }
  }

  function applyGeneratedBasics() {
    if (!aiDraft) return;
    setDraft((current) => ({
      ...current,
      fullName: aiDraft.fullName ?? current.fullName,
      headline: aiDraft.headline ?? current.headline,
      bio: aiDraft.bio ?? current.bio,
      school: aiDraft.school ?? current.school,
      grade: aiDraft.grade ?? current.grade,
      location: aiDraft.location ?? current.location,
      researchInterests: aiDraft.researchInterests.length ? aiDraft.researchInterests.join(", ") : current.researchInterests,
      achievements: aiDraft.achievements.length ? aiDraft.achievements.join("\n") : current.achievements,
    }));
    setMessage("Draft suggestions copied into the editor. Review and save them yourself.");
  }

  async function addSuggestedProject(project: GeneratedDraft["projects"][number]) {
    try {
      await api("/me/profile/projects", { method: "POST", body: JSON.stringify({ title: project.title, description: project.description, projectUrl: project.projectUrl, technologies: project.technologies, visibility: "PRIVATE" }) });
      await refresh(); setMessage(`“${project.title}” was added as a private project draft.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add that project."); }
  }

  async function addSuggestedSkill(name: string) {
    try { await api("/me/profile/skills", { method: "POST", body: JSON.stringify({ name, visibility: "PRIVATE" }) }); await refresh(); setMessage(`“${name}” was added as a private skill.`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add that skill."); }
  }

  async function addSuggestedPublication(item: GeneratedDraft["publications"][number]) {
    try { await api("/me/profile/research", { method: "POST", body: JSON.stringify({ title: item.title, researchArea: "Publication", publicationUrl: item.url, visibility: "PRIVATE" }) }); await refresh(); setMessage(`“${item.title}” was added as a private research item.`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add that publication."); }
  }

  async function deleteProject(id: string) { setError(""); try { await api(`/me/profile/projects/${id}`, { method: "DELETE" }); await refresh(); setMessage("Project removed. Review your profile again before publishing."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not remove project."); } }
  async function toggleProjectVisibility(project: Project) { setError(""); try { await api(`/me/profile/projects/${project.id}`, { method: "PATCH", body: JSON.stringify({ visibility: project.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC" }) }); await refresh(); setMessage("Project visibility updated. Review your profile again before publishing."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update project visibility."); } }
  async function addSkill(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); try { await api("/me/profile/skills", { method: "POST", body: JSON.stringify({ name: skillName, visibility: "PRIVATE" }) }); await refresh(); setSkillName(""); setMessage("Skill saved as private. Review your profile again before publishing."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add skill."); } }
  async function deleteSkill(id: string) { setError(""); try { await api(`/me/profile/skills/${id}`, { method: "DELETE" }); await refresh(); setMessage("Skill removed."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not remove skill."); } }
  async function toggleSkillVisibility(skill: Skill) { setError(""); try { await api(`/me/profile/skills/${skill.id}`, { method: "PATCH", body: JSON.stringify({ visibility: skill.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC" }) }); await refresh(); setMessage("Skill visibility updated. Review your profile again before publishing."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update skill visibility."); } }
  async function addResearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); try { await api("/me/profile/research", { method: "POST", body: JSON.stringify({ title: researchTitle, researchArea: researchArea || null, researchQuestion: researchQuestion || null, abstract: researchAbstract || null, visibility: "PRIVATE" }) }); await refresh(); setResearchTitle(""); setResearchArea(""); setResearchQuestion(""); setResearchAbstract(""); setMessage("Research saved as a private draft."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save research."); } }
  async function deleteResearch(id: string) { setError(""); try { await api(`/me/profile/research/${id}`, { method: "DELETE" }); await refresh(); setMessage("Research item removed."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not remove research."); } }
  async function toggleResearchVisibility(item: Research) { setError(""); try { await api(`/me/profile/research/${item.id}`, { method: "PATCH", body: JSON.stringify({ visibility: item.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC" }) }); await refresh(); setMessage("Research visibility updated. Review your profile again before publishing."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update research visibility."); } }
  async function deleteDocument(id: string) { setError(""); try { await api(`/me/profile/documents/${id}`, { method: "DELETE" }); await refresh(); setMessage("Private PDF and its profile-generation link were deleted."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete document."); } }
  async function deleteGeneration(id: string) { setError(""); try { await api(`/me/profile/generations/${id}`, { method: "DELETE" }); await refresh(); setMessage("AI draft history item deleted."); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete AI history."); } }
  async function markReviewed() {
    setReviewBusy(true); setSharingError(""); setSharingMessage("");
    try {
      const data = await api("/me/profile/review", { method: "POST", body: JSON.stringify({ confirmed: true }) }) as { profile: Profile };
      setWorkspace((current) => current ? { ...current, profile: data.profile } : current);
      setDraft(toDraft(data.profile)); setReviewChecked(true);
      setSharingMessage("Review saved. You can publish when the remaining steps are complete.");
    } catch (cause) {
      setSharingError(cause instanceof Error ? cause.message : "Could not record your review.");
    } finally { setReviewBusy(false); }
  }
  async function publish() {
    if (publishing || !workspace?.profile.publicConsent || !workspace.profile.reviewedAt || !profileComplete || hasUnsavedProfileChanges) return;
    setPublishing(true); setSharingError(""); setSharingMessage("");
    try {
      const data = await api("/me/profile/publish", { method: "POST", body: JSON.stringify({}) }) as { profile: Profile };
      setWorkspace((current) => current ? { ...current, profile: data.profile } : current);
      setDraft(toDraft(data.profile));
      setSharingMessage("Your profile is published and visible in the directory.");
    } catch (cause) {
      setSharingError(cause instanceof Error ? cause.message : "Could not publish your profile.");
    } finally { setPublishing(false); }
  }
  async function signOut() { const supabase = createSupabaseBrowserClient(); await supabase.auth.signOut(); window.location.assign("/"); }
  function setField<K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) { setDraft((current) => ({ ...current, [key]: value })); }

  const profileComplete = Boolean(draft.fullName?.trim() && draft.headline?.trim() && draft.bio?.trim() && (draft.researchInterests ?? "").split(",").some((item) => item.trim()));
  const hasUnsavedProfileChanges = Boolean(workspace && profileDraftSnapshot(draft) !== profileDraftSnapshot(toDraft(workspace.profile)));
  const profileStepComplete = profileComplete && !hasUnsavedProfileChanges;
  const activeStepIndex = Math.max(0, sectionNavigation.findIndex((item) => item.id === section));
  useEffect(() => {
    if (!loading && workspace && section !== "profile" && !profileStepComplete) router.replace("/dashboard/profile");
  }, [loading, profileStepComplete, router, section, workspace]);
  const publishBlocker = !profileComplete
    ? "Add your name, headline, bio, and at least one research interest in Profile details."
    : hasUnsavedProfileChanges
      ? "Save your latest profile edits before confirming your review."
      : !workspace?.profile.publicConsent
        ? "Turn on directory sharing to continue."
        : !workspace.profile.reviewedAt
          ? "Check the review box and confirm your review before publishing."
          : "Your profile is ready to publish.";

  if (loading) return <main className="workspace-loading"><span className="loading-dot" />Opening your private workspace…</main>;
  if (!workspace && error) return <main className="workspace-loading workspace-load-error"><div><p className="eyebrow">STUDENT WORKSPACE</p><h1>We couldn’t open your workspace.</h1><p role="alert">{error}</p><div className="verification-actions"><button className="button button-primary" onClick={() => window.location.reload()} type="button">Try again</button><Link className="button button-outline" href="/login">Back to sign in</Link></div></div></main>;
  return <main className="workspace-page"><header className="workspace-header"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="workspace-header-right"><ThemeToggle /><span className={`publish-status ${workspace?.profile.isPublished ? "is-live" : ""}`}><i />{workspace?.profile.isPublished ? "Published" : "Private draft"}</span>{workspace?.profile.isPublished && <Link className="workspace-preview-link" href={`/students/${workspace.profile.slug}`} target="_blank">View profile <ExternalLink size={13} /></Link>}{isAdmin && <Link className="workspace-preview-link" href="/admin">Admin</Link>}<button className="signout-button" onClick={() => void signOut()} type="button"><LogOut size={15} /> Sign out</button></div></header>
    <nav aria-label="Profile setup" className="workspace-top-nav" style={{ "--setup-progress": `${(activeStepIndex / (sectionNavigation.length - 1)) * 100}%` } as CSSProperties}>{sectionNavigation.map(({ id, label, icon: Icon }, index) => { const locked = id !== "profile" && !profileStepComplete; const current = section === id; return <Link aria-current={current ? "step" : undefined} aria-disabled={locked} className={`workspace-nav-item ${current ? "active" : ""} ${locked ? "locked" : ""} ${index < activeStepIndex ? "step-complete" : ""} ${index < sectionNavigation.length - 1 ? "has-connector" : ""}`} href={locked ? "/dashboard/profile" : `/dashboard/${id}`} key={id} onClick={(event) => { if (locked) { event.preventDefault(); setMessage("Finish and save your profile details before moving to the next section."); } }}><span className="workspace-nav-index">0{index + 1}</span><Icon size={16} /><span>{label}</span>{current && <span className="workspace-nav-current">Current</span>}</Link>; })}</nav>
    <div className="workspace-layout"><aside className="workspace-sidebar"><p className="eyebrow">STUDENT WORKSPACE · STEP {sectionNavigation.findIndex((item) => item.id === section) + 1} OF 4</p><h1>Your story,<br />as it grows.</h1><p className="sidebar-copy">A living record of your questions, research, and projects.</p><div className="privacy-note"><Eye size={14} /> Your profile stays private until you publish it.</div></aside>
      <div className="workspace-main">{error && <p className="workspace-alert error" role="alert">{error}</p>}{message && <p className="workspace-alert success" role="status">{message}</p>}
        {!process.env.NEXT_PUBLIC_SUPABASE_URL && <div className="workspace-alert error" role="status">Supabase isn’t configured yet. Add the Supabase project details from <code>.env.example</code> to enable sign-in.</div>}
        {section === "profile" && <section className="workspace-section" id="profile"><div className="workspace-section-heading"><div><p className="eyebrow">01 · YOUR PROFILE</p><h2>Introduce yourself</h2><p>Write in your own voice. Your profile starts private.</p></div><span className="section-number">01</span></div>
          <div className="avatar-editor"><div className="profile-avatar-preview">{avatarUrl ? <img alt="Profile photo preview" src={avatarUrl} /> : <span>{draft.fullName?.trim().charAt(0).toUpperCase() || <Camera size={22} />}</span>}</div><div className="avatar-editor-copy"><strong>Profile photo</strong><p>Add a clear photo or keep your initials. Your photo appears in the directory only when you publish your profile.</p><div className="avatar-editor-actions"><label className={`button button-outline photo-upload ${avatarBusy ? "is-busy" : ""}`}><input accept="image/jpeg,image/png,image/webp" disabled={avatarBusy} onChange={(event) => { void uploadProfilePhoto(event.target.files?.[0]); event.currentTarget.value = ""; }} type="file" /><Upload size={14} />{avatarBusy ? "Saving photo…" : avatarUrl ? "Change photo" : "Upload photo"}</label>{avatarUrl && <button className="text-button" disabled={avatarBusy} onClick={() => void removeProfilePhoto()} type="button"><X size={13} /> Remove</button>}</div><small>JPG, PNG, or WebP · max 3 MB</small></div></div>
          <form className="profile-form" onSubmit={saveProfile}><div className="form-two-col"><label>Full name<input maxLength={120} onChange={(e) => setField("fullName", e.target.value)} required value={draft.fullName ?? ""} /></label><label>Headline<input maxLength={180} onChange={(e) => setField("headline", e.target.value)} placeholder="What are you curious about?" value={draft.headline ?? ""} /></label></div><label>About you<textarea maxLength={3000} onChange={(e) => setField("bio", e.target.value)} placeholder="Share what you’re exploring, what you’ve learned, and what you hope to try next." rows={5} value={draft.bio ?? ""} /><small>{(draft.bio ?? "").length}/3000 characters</small></label><label>Research interests <small>Separate topics with commas</small><input onChange={(e) => setField("researchInterests", e.target.value)} placeholder="Ecology, data science, public health" value={draft.researchInterests ?? ""} /></label><label>Achievements <small>One per line, optional</small><textarea maxLength={15000} onChange={(e) => setField("achievements", e.target.value)} placeholder="A research milestone or recognition you’d like to share" rows={3} value={draft.achievements ?? ""} /></label><div className="form-three-col"><label>School<input maxLength={180} onChange={(e) => setField("school", e.target.value)} value={draft.school ?? ""} /></label><label>Grade<input maxLength={40} onChange={(e) => setField("grade", e.target.value)} placeholder="e.g. 10" value={draft.grade ?? ""} /></label><label>Location<input maxLength={160} onChange={(e) => setField("location", e.target.value)} placeholder="City or region" value={draft.location ?? ""} /></label></div><div className="visibility-controls"><p>Who can see these details?</p>{(["school", "grade", "location"] as const).map((field) => <label key={field}><span>{field[0].toUpperCase() + field.slice(1)}</span><select onChange={(e) => setField(`${field}Visibility` as "schoolVisibility" | "gradeVisibility" | "locationVisibility", e.target.value as Visibility)} value={draft[`${field}Visibility` as "schoolVisibility" | "gradeVisibility" | "locationVisibility"] ?? "PRIVATE"}><option value="PRIVATE">Only me</option><option value="PUBLIC">Public profile</option></select></label>)}</div><div className="save-row"><span>Draft changes must be reviewed before your profile can be published.</span><button className="button button-primary" disabled={saving} type="submit"><Save size={15} />{saving ? "Saving…" : "Save profile"}</button></div></form>
          <div className="resume-panel"><div className="resume-panel-heading"><span className="resume-icon"><FileText size={16} /></span><div><strong>Draft from a resume</strong><p>Your PDF stays in private storage. AI suggestions are never added or published automatically.</p></div></div><label className="ai-consent-check"><input checked={aiProcessingConsent} onChange={(event) => setAiProcessingConsent(event.target.checked)} type="checkbox" /> I want OpenAI to process this PDF to suggest profile details.</label><label className={`resume-upload ${aiBusy || !aiProcessingConsent ? "disabled" : ""}`}><input accept="application/pdf,.pdf" disabled={aiBusy || !aiProcessingConsent} onChange={(event) => { void generateFromResume(event.target.files?.[0]); event.currentTarget.value = ""; }} type="file" /><FileText size={16} />{aiBusy ? "Reading private PDF…" : "Choose a PDF (up to 5 MB)"}</label>{workspace?.documents.length ? <div className="private-document-list"><p>Private documents</p>{workspace.documents.map((document) => <div key={document.id}><span><FileText size={13} />{document.fileName}<small>{document.processingStatus.toLowerCase()}</small></span><button aria-label={`Delete ${document.fileName}`} className="icon-button delete-button" onClick={() => void deleteDocument(document.id)} type="button"><Trash2 size={14} /></button></div>)}</div> : null}{workspace?.generations.length ? <div className="private-document-list"><p>AI draft history</p>{workspace.generations.map((generation) => <div key={generation.id}><span><Sparkles size={13} />{generation.model}<small>{generation.processingStatus.toLowerCase()} · {new Date(generation.createdAt).toLocaleDateString()}</small></span><button aria-label="Delete AI draft history" className="icon-button delete-button" onClick={() => void deleteGeneration(generation.id)} type="button"><Trash2 size={14} /></button></div>)}</div> : null}{aiDraft && <div className="generated-draft"><div className="generated-draft-heading"><div><p className="eyebrow">AI DRAFT · NEEDS YOUR REVIEW</p><strong>Suggested details</strong></div><button className="button button-outline" onClick={applyGeneratedBasics} type="button"><Check size={14} /> Copy to editor</button></div><ul>{aiDraft.fullName && <li><b>Name</b><span>{aiDraft.fullName}</span></li>}{aiDraft.headline && <li><b>Headline</b><span>{aiDraft.headline}</span></li>}{aiDraft.bio && <li><b>Bio</b><span>{aiDraft.bio}</span></li>}{aiDraft.school && <li><b>School</b><span>{aiDraft.school}</span></li>}{aiDraft.grade && <li><b>Grade</b><span>{aiDraft.grade}</span></li>}{aiDraft.researchInterests.length > 0 && <li><b>Interests</b><span>{aiDraft.researchInterests.join(", ")}</span></li>}{aiDraft.achievements.length > 0 && <li><b>Achievements</b><span>{aiDraft.achievements.join(" · ")}</span></li>}</ul>{aiDraft.skills.length > 0 && <div className="suggested-projects"><p>Suggested skills</p>{aiDraft.skills.map((skill, index) => <div key={`${skill.name}-${index}`}><span><b>{skill.name}</b><small>{skill.category ?? "Skill"}</small></span><button className="button button-outline" onClick={() => void addSuggestedSkill(skill.name)} type="button"><Plus size={13} /> Add private</button></div>)}</div>}{aiDraft.projects.length > 0 && <div className="suggested-projects"><p>Suggested projects</p>{aiDraft.projects.map((project, index) => <div key={`${project.title}-${index}`}><span><b>{project.title}</b><small>{project.description ?? "No description in the resume."}</small></span><button className="button button-outline" onClick={() => void addSuggestedProject(project)} type="button"><Plus size={13} /> Add private</button></div>)}</div>}{aiDraft.publications.length > 0 && <div className="suggested-projects"><p>Suggested publications</p>{aiDraft.publications.map((item, index) => <div key={`${item.title}-${index}`}><span><b>{item.title}</b><small>{item.url ?? "No public URL in the resume."}</small></span><button className="button button-outline" onClick={() => void addSuggestedPublication(item)} type="button"><Plus size={13} /> Add private</button></div>)}</div>}</div>}</div>
          <div className="section-step-actions"><span>{profileStepComplete ? "Your profile details are saved. Next, add a project or skill." : "Save your name, headline, bio, and one research interest to unlock the next step."}</span>{profileStepComplete && <Link className="button button-primary" href="/dashboard/projects">Next: Projects & skills <ArrowRight size={15} /></Link>}</div>
        </section>}
        {section === "projects" && <section className="workspace-section" id="projects"><div className="workspace-section-heading"><div><p className="eyebrow">02 · THINGS YOU’VE MADE</p><h2>Projects & skills</h2><p>Show the process behind your ideas, not just the outcome.</p></div><span className="section-number">02</span></div><div className="project-list">{workspace?.projects.length ? workspace.projects.map((project) => <article className="project-row" key={project.id}><span className="project-icon"><Sparkles size={16} /></span><div><strong>{project.title}</strong><span>{project.visibility === "PUBLIC" ? "Public project" : "Private project"}{project.projectUrl ? ` · ${project.projectUrl}` : ""}</span></div><button aria-label={`Make ${project.title} ${project.visibility === "PUBLIC" ? "private" : "public"}`} className="icon-button" onClick={() => void toggleProjectVisibility(project)} title={project.visibility === "PUBLIC" ? "Make private" : "Make public"} type="button"><Eye size={14} /></button><button aria-label={`Delete ${project.title}`} className="icon-button delete-button" onClick={() => void deleteProject(project.id)} type="button"><Trash2 size={15} /></button></article>) : <p className="project-empty">No projects yet. Start with something you’re working on.</p>}</div><form className="project-add-form" onSubmit={(event) => void submitProject(event)}><label>Project title<input maxLength={140} onChange={(e) => setProjectTitle(e.target.value)} placeholder="A small experiment, prototype, or study" required value={projectTitle} /></label><label>Project link <span className="optional-label">optional</span><input onChange={(e) => setProjectUrl(e.target.value)} placeholder="https://" type="url" value={projectUrl} /></label><button className="button button-outline" type="submit"><Plus size={15} /> Add private project</button></form><div className="skill-editor"><p>Your skills</p><div className="skill-editor-list">{workspace?.skills.map((skill) => <span key={skill.id}>{skill.name}<button aria-label={`Make ${skill.name} ${skill.visibility === "PUBLIC" ? "private" : "public"}`} onClick={() => void toggleSkillVisibility(skill)} title={skill.visibility === "PUBLIC" ? "Make private" : "Make public"} type="button"><Eye size={12} /></button><button aria-label={`Remove ${skill.name}`} onClick={() => void deleteSkill(skill.id)} type="button"><Trash2 size={12} /></button></span>)}</div><form onSubmit={(event) => void addSkill(event)}><label className="sr-only" htmlFor="new-skill">Add a skill or tool</label><input id="new-skill" maxLength={80} onChange={(event) => setSkillName(event.target.value)} placeholder="Add a skill or tool" required value={skillName} /><button className="button button-outline" type="submit"><Plus size={14} /> Add private skill</button></form></div><div className="section-step-actions"><Link className="button button-outline" href="/dashboard/profile"><ArrowLeft size={15} /> Back to profile</Link><Link className="button button-primary" href="/dashboard/research">Next: Research <ArrowRight size={15} /></Link></div></section>}
        {section === "research" && <section className="workspace-section" id="research"><div className="workspace-section-heading"><div><p className="eyebrow">03 · QUESTIONS IN MOTION</p><h2>Research</h2><p>Capture the question, process, and what you’re learning so far.</p></div><span className="section-number">03</span></div><div className="project-list">{workspace?.research.length ? workspace.research.map((item) => <article className="project-row" key={item.id}><span className="project-icon"><FlaskConical size={16} /></span><div><strong>{item.title}</strong><span>{item.visibility === "PUBLIC" ? "Public research" : "Private draft"}{item.researchArea ? ` · ${item.researchArea}` : ""}</span></div><button aria-label={`Make ${item.title} ${item.visibility === "PUBLIC" ? "private" : "public"}`} className="icon-button" onClick={() => void toggleResearchVisibility(item)} title={item.visibility === "PUBLIC" ? "Make private" : "Make public"} type="button"><Eye size={14} /></button><button aria-label={`Delete ${item.title}`} className="icon-button delete-button" onClick={() => void deleteResearch(item.id)} type="button"><Trash2 size={15} /></button></article>) : <p className="project-empty">Your research questions and investigations will live here.</p>}</div><form className="research-add-form" onSubmit={(event) => void addResearch(event)}><div className="form-two-col"><label>Research title<input maxLength={180} onChange={(event) => setResearchTitle(event.target.value)} required value={researchTitle} /></label><label>Research area<input maxLength={120} onChange={(event) => setResearchArea(event.target.value)} placeholder="e.g. ecology" value={researchArea} /></label></div><label>Research question<input maxLength={500} onChange={(event) => setResearchQuestion(event.target.value)} placeholder="What are you trying to find out?" value={researchQuestion} /></label><label>Abstract or notes<textarea maxLength={5000} onChange={(event) => setResearchAbstract(event.target.value)} rows={3} value={researchAbstract} /></label><button className="button button-outline" type="submit"><Plus size={14} /> Add private research</button></form><div className="section-step-actions"><Link className="button button-outline" href="/dashboard/projects"><ArrowLeft size={15} /> Back to projects</Link><Link className="button button-primary" href="/dashboard/sharing">Next: Sharing & privacy <ArrowRight size={15} /></Link></div></section>}
        {section === "sharing" && <section className="workspace-section" id="sharing">
          <div className="workspace-section-heading"><div><p className="eyebrow">04 · YOUR CHOICE</p><h2>Sharing & privacy</h2><p>You can change your mind and unpublish at any time.</p></div><span className="section-number">04</span></div>
          {sharingError && <p className="workspace-alert error" role="alert">{sharingError}</p>}
          {sharingMessage && <p className="workspace-alert success" role="status">{sharingMessage}</p>}
          <div className="consent-panel">
            <div className="consent-copy"><strong>Show my profile in the Buildemics public directory.</strong><p>When enabled, the profile and only details you mark public can be seen by directory visitors. Your email and uploaded documents stay private.</p></div>
            <button aria-checked={workspace?.profile.publicConsent ?? false} aria-label="Show my profile in the Buildemics public directory" aria-busy={sharingBusy} className={`consent-toggle ${workspace?.profile.publicConsent ? "on" : ""}`} disabled={sharingBusy} onClick={() => void updateConsent(!workspace?.profile.publicConsent)} role="switch" type="button"><span /></button>
          </div>
          <div className="review-panel">
            <div className="review-number">05</div>
            <div className="review-copy"><strong>Review before publishing</strong><p>Check your details for accuracy and make sure every public field is one you want to share.</p><label className="review-check"><input checked={Boolean(workspace?.profile.reviewedAt) || reviewChecked} disabled={Boolean(workspace?.profile.reviewedAt) || reviewBusy} onChange={(event) => setReviewChecked(event.target.checked)} type="checkbox" /> I have reviewed this profile and confirm it reflects what I want to share.</label></div>
            <button className="button button-outline review-button" disabled={Boolean(workspace?.profile.reviewedAt) || !reviewChecked || reviewBusy || hasUnsavedProfileChanges} onClick={() => void markReviewed()} title={hasUnsavedProfileChanges ? "Save your latest profile changes before confirming the review." : undefined} type="button">{reviewBusy ? "Saving review…" : workspace?.profile.reviewedAt ? "Review confirmed" : <><Check size={15} /> Confirm review</>}</button>
          </div>
          <div className="publish-row"><div><strong>{workspace?.profile.isPublished ? "Your profile is live." : "Ready when you are."}</strong><p>{workspace?.profile.isPublished ? "Your public profile is visible in the directory." : "Publishing is a separate step after consent and review."}</p></div>{workspace?.profile.isPublished ? <button className="button button-outline" disabled={publishing} onClick={() => void api("/me/profile/unpublish", { method: "POST", body: "{}" }).then(() => refresh()).then(() => setSharingMessage("Your profile is now private.")).catch((cause: unknown) => setSharingError(cause instanceof Error ? cause.message : "Could not unpublish."))} type="button">Unpublish</button> : <button aria-describedby="publish-readiness" aria-busy={publishing} className="button button-primary" disabled={!workspace?.profile.publicConsent || !workspace?.profile.reviewedAt || !profileComplete || hasUnsavedProfileChanges || publishing} onClick={() => void publish()} title={publishBlocker} type="button">{publishing ? "Publishing…" : <><ArrowUpRight size={15} /> Publish profile</>}</button>}</div>
          {!workspace?.profile.isPublished && <p className="publish-readiness" id="publish-readiness" role="status" aria-live="polite">{publishBlocker}</p>}
          <div className={`publish-preview ${workspace?.profile.isPublished ? "is-live" : ""}`}>
            <div className="publish-preview-heading"><div><p className="eyebrow">{workspace?.profile.isPublished ? "PUBLISHED · LIVE IN THE DIRECTORY" : "YOUR DIRECTORY PREVIEW"}</p><h3>{workspace?.profile.isPublished ? "Your student card is live." : "Here’s what publishing creates."}</h3><p>We turn your chosen public details into a profile card. Your email, resume, and private drafts stay private.</p></div><span className="publish-preview-status"><i />{workspace?.profile.isPublished ? "Live" : "Private preview"}</span></div>
            <div className="publish-preview-content">
              <article aria-label="Preview of your student directory card" className="publish-directory-card">
                <div className="publish-directory-card-top"><span className="publish-directory-avatar">{avatarUrl ? <img alt="" src={avatarUrl} /> : (workspace?.profile.fullName?.trim().charAt(0).toUpperCase() || "S")}</span><span className="publish-directory-label"><Sparkles size={12} /> STUDENT RESEARCHER</span></div>
                <div className="publish-directory-copy"><p>{workspace?.profile.gradeVisibility === "PUBLIC" && workspace.profile.grade ? `GRADE ${workspace.profile.grade}` : "YOUNG RESEARCHER"}{workspace?.profile.locationVisibility === "PUBLIC" && workspace.profile.location ? ` · ${workspace.profile.location}` : ""}</p><h4>{workspace?.profile.fullName || "Your name"}</h4><strong>{workspace?.profile.headline || "Your research interests and ideas"}</strong><span>{workspace?.profile.bio || "A short introduction to what you are curious about and what you are exploring."}</span></div>
                {Boolean(workspace?.profile.researchInterests.length) && <div className="publish-directory-interests">{workspace?.profile.researchInterests.slice(0, 3).map((interest) => <span key={interest}>{interest}</span>)}</div>}
                <span aria-hidden="true" className="publish-directory-arrow"><ArrowUpRight size={16} /></span>
              </article>
              <div className="publish-preview-steps" aria-label="What happens after publishing"><div className="publish-preview-step"><span>01</span><div><strong>Your card is created</strong><p>Name, photo or initials, headline, bio, and interests.</p></div></div><div className="publish-preview-step"><span>02</span><div><strong>It joins the directory</strong><p>Visitors can discover your public profile and open its full page.</p></div></div><div className="publish-preview-step"><span>03</span><div><strong>You stay in control</strong><p>Change what’s public or unpublish from this page anytime.</p></div></div></div>
            </div>
            {workspace?.profile.isPublished && <div className="publish-preview-actions"><span><Check size={15} /> Your public profile is now discoverable.</span><div><Link className="button button-outline" href="/#student-list">See the directory <ArrowRight size={15} /></Link><Link className="button button-primary" href={`/students/${workspace.profile.slug}`} target="_blank">Open your profile <ExternalLink size={14} /></Link></div></div>}
          </div>
          <div className="section-step-actions"><Link className="button button-outline" href="/dashboard/research"><ArrowLeft size={15} /> Back to research</Link></div>
        </section>}
      </div>
    </div>
  </main>;
}
