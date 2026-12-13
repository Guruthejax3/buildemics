export type SampleStudent = {
  slug: string;
  fullName: string;
  headline: string;
  bio: string;
  school: null;
  grade: string;
  location: null;
  profilePhotoUrl: null;
  researchInterests: string[];
  achievements: string[];
  isBuildemicsResearcher: boolean;
  isSampleProfile: true;
  projects: { id: string; title: string; description: string; projectType: string; technologies: string[]; githubUrl: null; demoUrl: null; projectUrl: null }[];
  research: { id: string; title: string; researchArea: string; researchQuestion: string; abstract: string; methodology: null; findings: null; publicationUrl: null }[];
  skills: { id: string; name: string; category: string }[];
};

/** Clearly fictional local examples shown only while a connected directory has no published profiles. */
export const SAMPLE_STUDENTS: SampleStudent[] = [
  {
    slug: "sample-maya-chen", fullName: "Maya Chen", headline: "Mapping cooler routes through a warmer city",
    bio: "I’m exploring how trees and shade change the way a neighborhood feels on a hot day. I started by collecting street-level temperature readings and mapping the places that stay coolest.",
    school: null, grade: "10", location: null, profilePhotoUrl: null, researchInterests: ["Climate science", "Urban design", "Data visualization"],
    achievements: ["Completed the Buildemics research programme (sample profile)", "Presented a neighborhood heat map"], isBuildemicsResearcher: true, isSampleProfile: true,
    projects: [{ id: "maya-project", title: "A cooler walk home", description: "A map prototype comparing shade cover and afternoon temperatures on local walking routes.", projectType: "Research project", technologies: ["Field observations", "Mapping"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "maya-research", title: "Shade and sidewalk temperature", researchArea: "Climate science", researchQuestion: "How much can street trees change the temperature along a walking route?", abstract: "A small observational study comparing shaded and unshaded sidewalk readings at different times of day.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "maya-skill-1", name: "Data visualization", category: "Research" }, { id: "maya-skill-2", name: "Field notes", category: "Research" }],
  },
  {
    slug: "sample-aiden-patel", fullName: "Aiden Patel", headline: "Building small robots that can help in the garden",
    bio: "I like turning questions into things I can test. My current project looks at how a simple sensor can help a small robot avoid seedlings while moving through a garden bed.",
    school: null, grade: "9", location: null, profilePhotoUrl: null, researchInterests: ["Robotics", "Engineering", "Plant science"],
    achievements: ["Designed a first sensor-based prototype"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "aiden-project", title: "Seedling-safe rover", description: "An early prototype using distance sensors to navigate between marked planting rows.", projectType: "Engineering prototype", technologies: ["Arduino", "Distance sensors"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "aiden-research", title: "Sensing space between seedlings", researchArea: "Robotics", researchQuestion: "Can an inexpensive sensor detect a clear path between young plants?", abstract: "A prototype study testing sensor placement and stopping distance in a small model garden.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "aiden-skill-1", name: "Prototyping", category: "Engineering" }, { id: "aiden-skill-2", name: "Arduino", category: "Technology" }],
  },
  {
    slug: "sample-sofia-okafor", fullName: "Sofia Okafor", headline: "Tracing tiny plastics from shore to sea",
    bio: "I’m learning how researchers study pollution without disturbing the places they care about. My project compares simple observation methods for spotting visible plastic fragments along a shoreline.",
    school: null, grade: "11", location: null, profilePhotoUrl: null, researchInterests: ["Marine science", "Water quality", "Conservation"],
    achievements: ["Created a repeatable shoreline observation guide"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "sofia-project", title: "Shoreline observation kit", description: "A low-impact guide for recording visible litter types at consistent shoreline points.", projectType: "Research resource", technologies: ["Sampling design", "Field guide"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "sofia-research", title: "A consistent way to observe shoreline litter", researchArea: "Marine science", researchQuestion: "How can students record shoreline litter consistently without collecting it?", abstract: "A comparison of observation categories and sampling intervals for a simple, non-invasive shoreline study.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "sofia-skill-1", name: "Research design", category: "Research" }, { id: "sofia-skill-2", name: "Scientific writing", category: "Communication" }],
  },
  {
    slug: "sample-leo-martin", fullName: "Leo Martin", headline: "Asking better questions about everyday energy",
    bio: "I’m curious about where energy is used at home and which changes are easiest to measure. I’m building a simple model to compare everyday habits and possible energy savings.",
    school: null, grade: "8", location: null, profilePhotoUrl: null, researchInterests: ["Renewable energy", "Climate", "Mathematics"],
    achievements: ["Built an energy comparison worksheet"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "leo-project", title: "Everyday energy calculator", description: "A classroom-scale calculator for exploring how small changes affect estimated energy use.", projectType: "Data project", technologies: ["Spreadsheets", "Estimation"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "leo-research", title: "Comparing small energy choices", researchArea: "Renewable energy", researchQuestion: "Which everyday energy changes are easiest for a student to measure?", abstract: "A model comparing a short list of household changes using transparent estimates and assumptions.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "leo-skill-1", name: "Mathematical modeling", category: "Research" }, { id: "leo-skill-2", name: "Spreadsheets", category: "Technology" }],
  },
  {
    slug: "sample-amara-wilson", fullName: "Amara Wilson", headline: "Making health information easier to understand",
    bio: "I’m interested in how design can help people understand health information. I’m testing ways to make a student-friendly guide clear, calm, and easy to navigate.",
    school: null, grade: "10", location: null, profilePhotoUrl: null, researchInterests: ["Public health", "Biology", "Accessible design"],
    achievements: ["Drafted and reviewed a plain-language guide"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "amara-project", title: "Clear health guide", description: "A prototype guide exploring plain language, layout, and ways to make information easier to scan.", projectType: "Design research", technologies: ["Interview prompts", "Accessible writing"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "amara-research", title: "What makes a health guide easy to use?", researchArea: "Public health", researchQuestion: "Which design choices help young readers find key health information?", abstract: "A small design study comparing headings, summaries, and visual hierarchy in a student guide.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "amara-skill-1", name: "Plain-language writing", category: "Communication" }, { id: "amara-skill-2", name: "Interview planning", category: "Research" }],
  },
  {
    slug: "sample-noah-kim", fullName: "Noah Kim", headline: "Exploring how AI can support language learning",
    bio: "I’m looking at the ways digital tools can support language practice while keeping the learner in control. My first step is comparing feedback styles and checking where they help or confuse.",
    school: null, grade: "12", location: null, profilePhotoUrl: null, researchInterests: ["Artificial intelligence", "Education", "Human-computer interaction"],
    achievements: ["Outlined a responsible AI feedback study"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "noah-project", title: "Feedback style comparison", description: "A simple study plan comparing encouraging, direct, and example-based feedback for vocabulary practice.", projectType: "Research plan", technologies: ["Prompt design", "Survey design"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "noah-research", title: "Useful feedback for language practice", researchArea: "Artificial intelligence", researchQuestion: "Which kinds of digital feedback help learners decide what to try next?", abstract: "A planned comparison of feedback styles with attention to clarity, learner confidence, and independent choice.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "noah-skill-1", name: "Study design", category: "Research" }, { id: "noah-skill-2", name: "Data ethics", category: "Research" }],
  },
  {
    slug: "sample-priya-shah", fullName: "Priya Shah", headline: "Finding better ways to save water at school",
    bio: "I’m curious about the small choices that add up to a lot of water use. I’m comparing simple ways a school community can notice leaks and make water-saving habits easier to follow.",
    school: null, grade: "7", location: null, profilePhotoUrl: null, researchInterests: ["Water conservation", "Environmental science", "Community design"],
    achievements: ["Created a student-friendly water audit checklist"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "priya-project", title: "School water-watch checklist", description: "A practical checklist for recording water use observations and sharing possible improvements with a school community.", projectType: "Community science project", technologies: ["Observation", "Data collection"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "priya-research", title: "Small habits, shared water savings", researchArea: "Environmental science", researchQuestion: "Which everyday changes could help a school reduce avoidable water use?", abstract: "A student-led plan to observe common water-use points and compare low-cost ideas for making conservation easier.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "priya-skill-1", name: "Observation", category: "Research" }, { id: "priya-skill-2", name: "Community outreach", category: "Communication" }],
  },
  {
    slug: "sample-oliver-brooks", fullName: "Oliver Brooks", headline: "Designing clearer maps for getting around town",
    bio: "I like noticing where people get stuck when they use everyday information. My project explores how clearer symbols and route notes could help young people find local places with more confidence.",
    school: null, grade: "11", location: null, profilePhotoUrl: null, researchInterests: ["Human-centered design", "Geography", "Accessibility"],
    achievements: ["Tested a first map draft with student volunteers"], isBuildemicsResearcher: false, isSampleProfile: true,
    projects: [{ id: "oliver-project", title: "A more welcoming town map", description: "A prototype local map that tests plain-language labels, readable symbols, and useful route details.", projectType: "Design prototype", technologies: ["Map design", "User feedback"], githubUrl: null, demoUrl: null, projectUrl: null }],
    research: [{ id: "oliver-research", title: "What makes a route map easier to use?", researchArea: "Human-centered design", researchQuestion: "Which map details help students choose and follow a route around town?", abstract: "A small usability study comparing map labels and symbols, with attention to readability and accessible route information.", methodology: null, findings: null, publicationUrl: null }],
    skills: [{ id: "oliver-skill-1", name: "Map design", category: "Design" }, { id: "oliver-skill-2", name: "Usability feedback", category: "Research" }],
  },
];
