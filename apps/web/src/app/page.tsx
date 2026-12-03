import Link from "next/link";
import MentorPartners from "../components/mentor-partners";
import TypographyGlobe from "../components/typography-globe";
import ScrollExpand from "../components/scroll-expand";
import ProfileCard from "../components/profile-card";
import BuildemicsLogo from "../components/buildemics-logo";
import ThemeToggle from "../components/theme-toggle";
import { expandDirectorySearch } from "@buildemics/shared";
import { SAMPLE_STUDENTS, type SampleStudent } from "../lib/sample-students";
import { ArrowUpRight, ArrowRight, ArrowDown, Search, UsersRound, BookOpenText } from "lucide-react";

type PublicStudent = {
  slug: string;
  fullName: string;
  profilePhotoUrl: string | null;
  headline: string | null;
  bio: string | null;
  grade: string | null;
  location: string | null;
  isBuildemicsResearcher: boolean;
  researchInterests: string[];
  isSampleProfile?: boolean;
};

type DirectoryResponse = { students: PublicStudent[]; total: number };

function filterSampleStudents(query: Record<string, string | string[] | undefined>): SampleStudent[] {
  const value = (key: string) => typeof query[key] === "string" ? (query[key] as string).trim().toLowerCase() : "";
  const q = value("q");
  const searchTerms = expandDirectorySearch(q);
  const interest = value("interest");
  const skill = value("skill");
  const project = value("project");
  const school = value("school");
  const grade = value("grade");
  const researcher = value("researcher");

  return SAMPLE_STUDENTS.filter((student) => {
    const corpus = [student.fullName, student.headline, student.bio, ...student.researchInterests,
      ...student.research.flatMap((item) => [item.title, item.researchArea, item.researchQuestion, item.abstract]),
      ...student.projects.flatMap((item) => [item.title, item.description, ...item.technologies]),
      ...student.skills.map((item) => item.name)].join(" ").toLowerCase();
    if (searchTerms.length && !searchTerms.some((term) => corpus.includes(term.toLowerCase()))) return false;
    if (interest && !student.researchInterests.some((item) => item.toLowerCase().includes(interest)) && !student.research.some((item) => item.researchArea.toLowerCase().includes(interest))) return false;
    if (skill && !student.skills.some((item) => item.name.toLowerCase().includes(skill))) return false;
    if (project && !student.projects.some((item) => item.title.toLowerCase().includes(project) || item.description.toLowerCase().includes(project))) return false;
    if (school) return false;
    if (grade && student.grade !== grade) return false;
    if (researcher === "true" && !student.isBuildemicsResearcher) return false;
    if (researcher === "false" && student.isBuildemicsResearcher) return false;
    return true;
  });
}

async function getStudents(searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const key of ["q", "interest", "skill", "project", "school", "grade", "researcher"]) {
    const value = searchParams[key];
    if (typeof value === "string" && value.trim()) params.set(key, value.trim());
  }
  const baseUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const sampleFallback = () => {
    const samples = filterSampleStudents(searchParams);
    return { students: samples, total: samples.length, available: false, sampleData: true };
  };
  try {
    const response = await fetch(`${baseUrl}/directory?${params.toString()}`, { cache: "no-store" });
    if (!response.ok) return sampleFallback();
    const data = (await response.json()) as DirectoryResponse;
    if ((data.total ?? 0) > 0) return { students: data.students ?? [], total: data.total, available: true, sampleData: false };

    if (params.size > 0) {
      const baseline = await fetch(`${baseUrl}/directory`, { cache: "no-store" });
      if (!baseline.ok) return sampleFallback();
      const baselineData = await baseline.json() as DirectoryResponse;
      if ((baselineData.total ?? 0) > 0) return { students: [], total: 0, available: true, sampleData: false };
    }

    const samples = filterSampleStudents(searchParams);
    return { students: samples, total: samples.length, available: true, sampleData: true };
  } catch {
    return sampleFallback();
  }
}

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const { students, total, available, sampleData } = await getStudents(query);
  const currentQuery = typeof query.q === "string" ? query.q : "";

  return (
    <main className="min-h-screen bg-chalk home-main" id="main-content">
      <a className="skip-link" href="#directory-title">Skip to directory</a>
      <header className="site-header">
        <Link aria-label="Buildemics home" className="brand" href="/"><BuildemicsLogo /></Link>
        <nav aria-label="Main navigation" className="top-nav">
          <Link className="nav-link active" href="/">Explore students</Link>
          <Link className="nav-link" href="#how-it-works">How it works</Link>
        </nav>
        <div className="header-actions">
          <Link className="nav-link signin-link" href="/login">Log in</Link>
          <ThemeToggle />
          <Link className="button button-small button-primary" href="/signup">Create a profile <ArrowUpRight size={15} /></Link>
        </div>
      </header>

      <section aria-labelledby="home-title" className="directory-hero">
        <div className="hero-content">
          <div className="hero-intro">
            <h1 id="home-title">Young Minds.<br />Real Research.<br /><span>Lasting Impact.</span></h1>
            <p className="hero-copy">One-to-one guidance from PhD researchers for curious students in grades 6–12.</p>
            <form action="/" className="search-form" role="search">
              <Search aria-hidden="true" className="search-icon" size={19} />
              <label className="sr-only" htmlFor="directory-search">Search students, research, or skills</label>
              <input autoComplete="off" defaultValue={currentQuery} id="directory-search" name="q" placeholder="Try climate change, coding, or a student name" />
              <button aria-label="Search directory" className="button button-primary search-button" type="submit">Search <ArrowRight aria-hidden="true" size={16} /></button>
            </form>
            <div className="hero-meta"><span>Grades 6–12</span><span>Student-led work</span><span>Private until you publish</span></div>
          </div>
          <div className="hero-visual"><TypographyGlobe /></div>
        </div>
      </section>

      <MentorPartners />

      <ScrollExpand
        alt="A typographic purple globe formed from PhD researcher mentors and Buildemics lettering."
        className="research-scroll-expand"
        holdDistance={0.12}
        overlayScrim={0.42}
        scrollDistance={0.78}
        scrollHint="SCROLL TO OPEN THE DIRECTORY"
        smoothing={0.08}
        src="/research-world.svg"
        title="One question can open a new world."
        useWindowScroll
      >
        <div className="research-expand-copy">
          <p className="eyebrow-light">YOUR NEXT CHAPTER</p>
          <h2>Find a question worth following.</h2>
          <p>Search student research, projects, and interests to see where your curiosity can lead.</p>
          <a className="research-expand-cta" href="#directory-filters">Explore the directory <ArrowDown aria-hidden="true" size={16} /></a>
        </div>
      </ScrollExpand>

      <section aria-labelledby="directory-title" className="directory-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR NEXT INSPIRATION</p>
            <h2 id="directory-title" tabIndex={-1}>Students making things happen</h2>
            <p className="section-subtitle">Browse projects, research interests, and student stories.</p>
          </div>
          <div className="directory-count"><UsersRound size={16} /> {available ? `${total} ${total === 1 ? "profile" : "profiles"}` : "Directory"}</div>
        </div>

        <nav aria-label="Directory navigation" className="directory-nav">
          <div className="directory-nav-links">
            <Link aria-current={query.researcher === "true" ? undefined : "page"} className={query.researcher === "true" ? "directory-nav-link" : "directory-nav-link active"} href="/#directory-title">All students</Link>
            <Link aria-current={query.researcher === "true" ? "page" : undefined} className={query.researcher === "true" ? "directory-nav-link active" : "directory-nav-link"} href="/?researcher=true#directory-title">Programme graduates</Link>
            <a className="directory-nav-link" href="#directory-filters">Search &amp; filters</a>
          </div>
          <Link className="directory-nav-cta" href="/signup">Create a profile <ArrowUpRight aria-hidden="true" size={15} /></Link>
        </nav>
        <p className="directory-priority-note">{sampleData ? "Clearly marked sample profiles show how the directory works; the featured example appears first." : "Programme graduates are featured first. Every student chooses what to share."}</p>

        <form action="/" className="filter-bar" id="directory-filters">
          <label className="filter-search"><Search size={16} /><span className="sr-only">Search directory</span><input defaultValue={currentQuery} name="q" placeholder="Try “students exploring ocean pollution”" /></label>
          <label><span className="sr-only">Research area</span><input className="filter-text" defaultValue={typeof query.interest === "string" ? query.interest : ""} name="interest" placeholder="Research area" /></label>
          <label><span className="sr-only">Skill</span><input className="filter-text" defaultValue={typeof query.skill === "string" ? query.skill : ""} name="skill" placeholder="Skill" /></label>
          <label><span className="sr-only">Project</span><input className="filter-text" defaultValue={typeof query.project === "string" ? query.project : ""} name="project" placeholder="Project" /></label>
          <label><span className="sr-only">School</span><input className="filter-text" defaultValue={typeof query.school === "string" ? query.school : ""} name="school" placeholder="School" /></label>
          <label><span className="sr-only">Grade</span><select defaultValue={typeof query.grade === "string" ? query.grade : ""} name="grade"><option value="">All grades</option>{Array.from({ length: 7 }, (_, index) => <option key={index} value={String(index + 6)}>Grade {index + 6}</option>)}</select></label>
        </form>
        <p className="directory-search-hint">Search by name, skill, or a research question. Related topics are included in results.</p>

        {students.length ? (
          <div className="student-grid" id="student-list">
            {students.map((student) => (
              <div className="directory-card-wrap" key={student.slug}>
                {student.isSampleProfile && <span className="sample-profile-badge">Sample profile</span>}
                <ProfileCard student={student} />
              </div>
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

      <footer className="site-footer"><Link aria-label="Buildemics home" className="brand footer-brand" href="/"><BuildemicsLogo /></Link><span>Young Minds. Real Research. Lasting Impact.</span><Link href="/login">Student sign in <ArrowRight size={14} /></Link><span>© {new Date().getFullYear()} Buildemics</span></footer>
    </main>
  );
}
