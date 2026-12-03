import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, FlaskConical, Sparkles } from "lucide-react";
import BuildemicsLogo from "../../../components/buildemics-logo";
import ThemeToggle from "../../../components/theme-toggle";
import ShareProfileButton from "../../../components/share-profile-button";
import { SAMPLE_STUDENTS } from "../../../lib/sample-students";

type PublicStudent = {
  slug: string; fullName: string | null; headline: string | null; bio: string | null; school: string | null; grade: string | null;
  location: string | null; profilePhotoUrl: string | null; researchInterests: string[]; achievements: string[]; isBuildemicsResearcher: boolean;
  projects: { id: string; title: string; description: string | null; projectType: string | null; technologies: string[]; githubUrl: string | null; demoUrl: string | null; projectUrl: string | null }[];
  research: { id: string; title: string; researchArea: string | null; researchQuestion: string | null; abstract: string | null; methodology: string | null; findings: string | null; publicationUrl: string | null }[];
  skills: { id: string; name: string; category: string | null }[];
  isSampleProfile?: boolean;
};

async function getProfile(slug: string): Promise<PublicStudent | null> {
  const baseUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  try { const response = await fetch(`${baseUrl}/directory/${encodeURIComponent(slug)}`, { cache: "no-store" }); if (response.ok) { const data = await response.json() as { student?: PublicStudent }; if (data.student) return data.student; } }
  catch { /* A clearly marked local sample can render without the API during demos. */ }
  return SAMPLE_STUDENTS.find((student) => student.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const student = await getProfile(slug);
  if (!student) return { title: "Student profile not found" };
  const title = `${student.fullName ?? "Student Researcher"} — Student Profile`;
  const description = student.bio?.slice(0, 160) || student.headline || "Explore this student's research interests and projects on Buildemics.";
  const url = `/students/${student.slug}`;
  return { title, description, alternates: { canonical: url }, robots: student.isSampleProfile ? { index: false, follow: false } : undefined, openGraph: { title, description, url, type: "profile", images: [{ url: `/students/${student.slug}/opengraph-image` }] }, twitter: { card: "summary_large_image", title, description } };
}

export default async function StudentProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const student = await getProfile(slug);
  if (!student) notFound();
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: student.fullName,
    description: student.bio || student.headline, url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/students/${student.slug}`,
    knowsAbout: student.researchInterests,
    ...(student.location ? { homeLocation: { "@type": "Place", name: student.location } } : {}),
    ...(student.school ? { affiliation: { "@type": "EducationalOrganization", name: student.school } } : {}),
  };
  return <main className="public-profile-page"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} /><header className="site-header"><Link className="brand" href="/"><BuildemicsLogo /></Link><nav className="header-actions"><ThemeToggle /><ShareProfileButton /><Link className="nav-link" href="/">Explore students</Link><Link className="button button-small button-primary" href="/signup">Create a profile <ArrowUpRight size={15} /></Link></nav></header>{student.isSampleProfile && <p className="sample-profile-notice">Sample profile · fictional example for preview only</p>}<section className="profile-hero"><div className="profile-breadcrumb"><Link href="/"><ArrowLeft size={14} /> Student directory</Link><span>/</span><span>Profile</span></div><div className="profile-identity"><div className="profile-avatar">{student.profilePhotoUrl ? <img alt={`${student.fullName ?? "Student"} profile photo`} src={student.profilePhotoUrl} /> : student.fullName?.charAt(0).toUpperCase() ?? "S"}</div><div className="profile-name-wrap">{student.isSampleProfile && <span className="sample-profile-badge">Sample profile</span>}{student.isBuildemicsResearcher && <span className="researcher-badge"><Sparkles size={12} /> Buildemics Researcher</span>}<h1>{student.fullName}</h1><p>{student.headline || "Student researcher and builder"}</p></div></div><div className="profile-quick-facts">{student.grade && <span>Grade {student.grade}</span>}{student.school && <span>{student.school}</span>}{student.location && <span>{student.location}</span>}</div></section><div className="profile-content"><article className="profile-main-column"><section className="profile-content-section"><p className="eyebrow">A LITTLE ABOUT ME</p><h2>My story</h2><p className="profile-bio">{student.bio || student.headline}</p></section>{student.achievements.length > 0 && <section className="profile-content-section"><p className="eyebrow">MILESTONES</p><h2>Achievements</h2><ul className="achievement-list">{student.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul></section>}{student.researchInterests.length > 0 && <section className="profile-content-section"><p className="eyebrow">QUESTIONS I’M FOLLOWING</p><h2>Research interests</h2><div className="interest-list profile-interests">{student.researchInterests.map((item) => <span className="interest-tag" key={item}>{item}</span>)}</div></section>}{student.research.length > 0 && <section className="profile-content-section"><p className="eyebrow">INVESTIGATIONS</p><h2>Research</h2><div className="profile-work-list">{student.research.map((item) => <article className="work-item" key={item.id}><span className="work-icon"><FlaskConical size={16} /></span><div><h3>{item.title}</h3>{item.researchArea && <p className="work-kicker">{item.researchArea}</p>}{item.researchQuestion && <p><strong>Question:</strong> {item.researchQuestion}</p>}{item.abstract && <p>{item.abstract}</p>}{item.publicationUrl && <a className="text-link" href={item.publicationUrl} rel="noreferrer" target="_blank">Read publication <ExternalLink size={13} /></a>}</div></article>)}</div></section>}{student.projects.length > 0 && <section className="profile-content-section"><p className="eyebrow">BUILT AND EXPLORED</p><h2>Projects</h2><div className="profile-work-list">{student.projects.map((item) => <article className="work-item" key={item.id}><span className="work-icon"><Sparkles size={16} /></span><div><h3>{item.title}</h3>{item.projectType && <p className="work-kicker">{item.projectType}</p>}{item.description && <p>{item.description}</p>}{item.technologies.length > 0 && <div className="interest-list">{item.technologies.map((technology) => <span className="interest-tag" key={technology}>{technology}</span>)}</div>}<div className="project-links">{item.projectUrl && <a href={item.projectUrl} rel="noreferrer" target="_blank">Project <ExternalLink size={13} /></a>}{item.demoUrl && <a href={item.demoUrl} rel="noreferrer" target="_blank">Demo <ExternalLink size={13} /></a>}{item.githubUrl && <a href={item.githubUrl} rel="noreferrer" target="_blank">GitHub <ExternalLink size={13} /></a>}</div></div></article>)}</div></section>}</article><aside className="profile-aside"><section><p className="eyebrow">SKILLS & TOOLS</p>{student.skills.length ? <div className="skill-list">{student.skills.map((skill) => <span key={skill.id}>{skill.name}</span>)}</div> : <p className="aside-empty">Interests and projects tell the story here.</p>}</section><p className="profile-aside-note">A student’s work is always growing. This profile was shared by choice.</p></aside></div><footer className="profile-footer"><Link className="brand footer-brand" href="/"><BuildemicsLogo /></Link><Link href="/">Explore more students <ArrowUpRight size={13} /></Link><span>Student-owned profile</span></footer></main>;
}
