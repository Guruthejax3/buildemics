import Link from "next/link";
import MentorPartners from "../components/mentor-partners";
import PixelGlobe from "../components/pixel-globe";
import { ArrowUpRight, ArrowRight, Search, Sparkles, UsersRound, BookOpenText } from "lucide-react";

type PublicStudent = {
  slug: string;
  fullName: string;
  headline: string | null;
  bio: string | null;
  grade: string | null;
  location: string | null;
  isBuildemicsResearcher: boolean;
  researchInterests: string[];
};

type DirectoryResponse = { students: PublicStudent[]; total: number };

async function getStudents(searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const key of ["q", "interest", "skill", "project", "school", "grade", "researcher"]) {
    const value = searchParams[key];
    if (typeof value === "string" && value.trim()) params.set(key, value.trim());
  }
  const baseUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  try {
    const response = await fetch(`${baseUrl}/directory?${params.toString()}`, { cache: "no-store" });
    if (!response.ok) return { students: [], total: 0, available: false };
    const data = (await response.json()) as DirectoryResponse;
    return { students: data.students ?? [], total: data.total ?? 0, available: true };
  } catch {
    return { students: [], total: 0, available: false };
  }
}

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const { students, total, available } = await getStudents(query);
  const currentQuery = typeof query.q === "string" ? query.q : "";

  return (
    <main className="min-h-screen bg-chalk home-main" id="main-content">
      <a className="skip-link" href="#directory-title">Skip to directory</a>
      <header className="site-header">
        <Link aria-label="Buildemics home" className="brand" href="/">
          <span className="brand-mark" aria-hidden="true"><BookOpenText size={21} strokeWidth={2.2} /></span>
          <span>buildemics<span className="brand-period">.</span></span>
        </Link>
        <nav aria-label="Main navigation" className="top-nav">
          <Link className="nav-link active" href="/">Explore students</Link>
          <Link className="nav-link" href="#how-it-works">How it works</Link>
        </nav>
        <div className="header-actions">
          <Link className="nav-link signin-link" href="/login">Log in</Link>
          <Link className="button button-small button-primary" href="/signup">Create a profile <ArrowUpRight size={15} /></Link>
        </div>
      </header>

      <section aria-labelledby="home-title" className="directory-hero">
        <div className="hero-content">
          <div className="hero-intro">
            <p className="eyebrow hero-kicker"><span aria-hidden="true" className="hero-kicker-dot" /> THE BUILDEMICS STUDENT DIRECTORY</p>
            <h1 id="home-title">Real research.<br /><span>Real mentors.</span></h1>
            <p className="hero-copy">One-to-one guidance from PhD researchers for curious students in grades 6–12.</p>
            <form action="/" className="search-form" role="search">
              <Search aria-hidden="true" className="search-icon" size={19} />
              <label className="sr-only" htmlFor="directory-search">Search students, research, or skills</label>
              <input autoComplete="off" defaultValue={currentQuery} id="directory-search" name="q" placeholder="Search students, projects, or research" />
              <button aria-label="Search directory" className="button button-primary search-button" type="submit">Search <ArrowRight aria-hidden="true" size={16} /></button>
            </form>
            <div className="hero-meta"><span>Grades 6–12</span><span>Student-led work</span><span>Private until you publish</span></div>
          </div>
          <div className="hero-visual"><PixelGlobe /></div>
        </div>
      </section>

      <MentorPartners />

      <section aria-labelledby="directory-title" className="directory-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR NEXT INSPIRATION</p>
            <h2 id="directory-title" tabIndex={-1}>Students making things happen</h2>
            <p className="section-subtitle">Browse projects, research interests, and student stories.</p>
          </div>
          <div className="directory-count"><UsersRound size={16} /> {available ? `${total} ${total === 1 ? "profile" : "profiles"}` : "Directory"}</div>
        </div>

        <aside aria-label="Who can appear in the directory" className="directory-path">
          <span aria-hidden="true" className="directory-path-mark"><Sparkles size={16} /></span>
          <p><strong>Buildemics research programme graduates are featured first.</strong> Any student can create a profile and appear in the directory after reviewing it and choosing to publish.</p>
        </aside>

        <form action="/" className="filter-bar">
          <label className="filter-search"><Search size={16} /><span className="sr-only">Search directory</span><input defaultValue={currentQuery} name="q" placeholder="Search by name, interest, or skill" /></label>
          <label><span className="sr-only">Research area</span><input className="filter-text" defaultValue={typeof query.interest === "string" ? query.interest : ""} name="interest" placeholder="Research area" /></label>
          <label><span className="sr-only">Skill</span><input className="filter-text" defaultValue={typeof query.skill === "string" ? query.skill : ""} name="skill" placeholder="Skill" /></label>
          <label><span className="sr-only">Project</span><input className="filter-text" defaultValue={typeof query.project === "string" ? query.project : ""} name="project" placeholder="Project" /></label>
          <label><span className="sr-only">School</span><input className="filter-text" defaultValue={typeof query.school === "string" ? query.school : ""} name="school" placeholder="School" /></label>
          <label><span className="sr-only">Grade</span><select defaultValue={typeof query.grade === "string" ? query.grade : ""} name="grade"><option value="">All grades</option>{Array.from({ length: 7 }, (_, index) => <option key={index} value={String(index + 6)}>Grade {index + 6}</option>)}</select></label>
          <button aria-pressed={query.researcher === "true"} className={`researcher-filter ${query.researcher === "true" ? "selected" : ""}`} name="researcher" value={query.researcher === "true" ? "false" : "true"} type="submit"><Sparkles aria-hidden="true" size={15} />{query.researcher === "true" ? "Show all students" : "Programme graduates only"}</button>
        </form>

        {students.length ? (
          <div className="student-grid">
            {students.map((student) => (
              <article className="student-card" key={student.slug}>
                <div className="student-card-top"><span className="student-avatar">{student.fullName.trim().charAt(0).toUpperCase()}</span>{student.isBuildemicsResearcher && <span className="researcher-badge"><Sparkles size={12} /> Programme graduate</span>}</div>
                <div className="student-card-copy"><p className="student-grade">{student.grade ? `GRADE ${student.grade}` : "STUDENT RESEARCHER"}{student.location ? ` · ${student.location}` : ""}</p><h3><Link href={`/students/${student.slug}`}>{student.fullName}</Link></h3><p className="student-headline">{student.headline || "Student researcher and builder"}</p>{student.bio && <p className="student-bio">{student.bio}</p>}</div>
                {student.researchInterests.length > 0 && <div className="interest-list">{student.researchInterests.slice(0, 3).map((interest) => <span className="interest-tag" key={interest}>{interest}</span>)}</div>}
                <Link aria-label={`View ${student.fullName}'s profile`} className="card-arrow" href={`/students/${student.slug}`}><ArrowUpRight size={18} /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-directory">
            <div className="empty-mark"><BookOpenText size={21} /></div>
            <p className="eyebrow">A LITTLE ROOM TO BEGIN</p>
            <h3>{currentQuery ? "No profiles match that search yet." : "The next story could be yours."}</h3>
            <p>{available ? "Published student profiles will appear here after students review their work and choose to share it." : "The directory will show student profiles after the database is connected and students choose to publish."}</p>
            {!currentQuery && <Link className="text-link" href="/signup">Start your student profile <ArrowRight size={16} /></Link>}
          </div>
        )}
      </section>

      <section aria-labelledby="how-title" className="how-section" id="how-it-works">
        <div className="how-heading"><p className="eyebrow">BUILT AROUND STUDENT OWNERSHIP</p><h2 id="how-title">Good work grows<br />one question at a time.</h2><p className="how-intro">A student’s next step starts with a question they want to follow.</p></div>
        <div className="how-steps"><article><span>01</span><h3>Explore</h3><p>Find young people asking thoughtful questions and making things to learn more.</p></article><article><span>02</span><h3>Make</h3><p>Turn an interest into a project, an experiment, or a line of inquiry worth following.</p></article><article><span>03</span><h3>Share</h3><p>Students review every detail and choose what they want the public to see.</p></article></div>
      </section>

      <footer className="site-footer"><Link aria-label="Buildemics home" className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true"><BookOpenText size={19} /></span><span>buildemics<span className="brand-period">.</span></span></Link><span>Real research. Real mentors.</span><Link href="/login">Student sign in <ArrowRight size={14} /></Link><span>© {new Date().getFullYear()} Buildemics</span></footer>
    </main>
  );
}
