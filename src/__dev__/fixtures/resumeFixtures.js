// =============================================================================
// resumeFixtures.js — Development-only sample resume data
//
// Gated by NEXT_PUBLIC_ENABLE_DEV_FIXTURES=true
// NEVER imported directly — always use getDevResumeData() which returns null
// in production, causing pages to fall back to createDefaultResumeData().
//
// To enable in development: add to .env.local:
//   NEXT_PUBLIC_ENABLE_DEV_FIXTURES=true
// =============================================================================

const JOHN_DOE_RESUME = {
  resume_id: "7a3f4b2e-1c9d-4e5b-8a2f-3f2c9b0a1e77",
  source_file: null,
  contact: {
    name: "John Doe",
    title: "Senior Full Stack Software Engineer",
    email: "ahmad.raza.dev@gmail.com",
    phones: ["+92 300 1234567"],
    location: "Lahore, Pakistan",
    profiles: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/johndoe" },
      { platform: "GitHub", url: "https://github.com/johndoe-dev" },
      { platform: "Portfolio", url: "johndoe.dev" },
    ],
  },
  summary:
    "Results-driven Full Stack Engineer with 7+ years of experience building scalable web applications, distributed systems, and high-performance APIs. Strong expertise in React, Node.js, and cloud-native architecture. Passionate about performance optimization, clean architecture, and shipping reliable software at scale.",
  experience: [
    {
      id: "exp1",
      title: "Senior Full Stack Engineer",
      company: "TechNova Solutions",
      location: "Lahore, Pakistan",
      date_range: { start: "Jan 2022", end: "", is_current: true },
      description: [
        "Led development of multi-tenant SaaS platform serving 120k+ active users.",
        "Architected microservices infrastructure using Node.js and Docker.",
        "Implemented advanced caching strategies reducing API latency by 48%.",
      ],
      achievements: [
        "Reduced cloud infrastructure cost by 32% through performance optimization.",
        "Designed CI/CD pipeline reducing deployment time from 40 min to 6 min.",
      ],
      raw_block: null,
      confidence: null,
    },
    {
      id: "exp2",
      title: "Full Stack Developer",
      company: "ByteCraft Labs",
      location: "Remote",
      date_range: { start: "Jun 2019", end: "Dec 2021", is_current: false },
      description: [
        "Built production-grade React dashboards with real-time analytics.",
        "Developed REST and GraphQL APIs for fintech clients.",
        "Collaborated with UX teams to improve product usability.",
      ],
      achievements: [
        "Improved frontend performance score from 62 to 94 (Lighthouse).",
      ],
      raw_block: null,
      confidence: null,
    },
  ],
  education: [
    {
      id: "edu1",
      institution: "University of Engineering and Technology",
      city: "Lahore",
      degree: "Bachelor of Science",
      field_of_study: "Computer Science",
      date_range: { start: "2015", end: "2019", is_current: false },
      gpa: "3.62 / 4.00",
      coursework: [
        "Data Structures",
        "Operating Systems",
        "Distributed Systems",
        "Machine Learning",
      ],
      raw_block: null,
      confidence: null,
    },
  ],
  skills: [
    { name: "JavaScript", category: "Programming", proficiency: "Expert" },
    { name: "TypeScript", category: "Programming", proficiency: "Advanced" },
    { name: "Python", category: "Programming", proficiency: "Advanced" },
    { name: "React", category: "Frontend", proficiency: "Expert" },
    { name: "Next.js", category: "Frontend", proficiency: "Advanced" },
    { name: "Node.js", category: "Backend", proficiency: "Expert" },
    { name: "PostgreSQL", category: "Database", proficiency: "Advanced" },
  ],
  tools: [
    { name: "Docker", category: "DevOps" },
    { name: "Kubernetes", category: "DevOps" },
    { name: "AWS", category: "Cloud" },
    { name: "GitHub Actions", category: "CI/CD" },
    { name: "Redis", category: "Infrastructure" },
  ],
  projects: [
    {
      id: "proj1",
      name: "AI Resume Builder SaaS",
      description:
        "Full-stack AI-powered resume generation platform with template rendering and PDF export.",
      technologies: ["React", "Node.js", "OpenAI API", "PostgreSQL"],
      url: "https://resumeai.app",
      github: "github.com/johndoe-dev/resume-builder",
      date: "2024",
      role: "Lead Developer",
      highlights: [
        "Implemented dynamic template rendering engine.",
        "Integrated AI content generation pipeline.",
        "Supports 10k+ monthly active users.",
      ],
      raw_block: null,
    },
    {
      id: "proj2",
      name: "Realtime Analytics Dashboard",
      description:
        "Streaming analytics dashboard processing live event data with WebSockets.",
      technologies: ["React", "Node.js", "Redis", "WebSocket"],
      url: "",
      github: "github.com/johndoe-dev/realtime-dashboard",
      date: "2023",
      role: "Full Stack Engineer",
      highlights: ["Processes 50k events/minute with sub-second latency."],
      raw_block: null,
    },
  ],
  certifications: [
    {
      id: "cert1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "2023",
      expiry_date: "2026",
      credential_id: "AWS-CSA-112233",
      url: "https://aws.amazon.com/certification",
      raw_block: null,
    },
  ],
  achievements: [
    "Top 1% contributor on internal engineering productivity metrics.",
    "Winner of National Software Innovation Hackathon 2022.",
  ],
  publications: [
    {
      id: "pub1",
      title: "Scaling Microservices for High Throughput Systems",
      authors: ["John Doe"],
      venue: "International Journal of Software Engineering",
      date: "2023",
      url: "",
      doi: "10.1234/ijse.2023.56789",
    },
  ],
  volunteer: [
    {
      id: "vol1",
      organization: "Code for Pakistan",
      role: "Mentor",
      date_range: { start: "2021", end: "", is_current: true },
      description:
        "Mentor junior developers in open-source and software engineering fundamentals.",
      achievements: ["Guided 40+ students into professional software careers."],
    },
  ],
  languages: [
    { language: "English", proficiency: "Fluent" },
    { language: "Urdu", proficiency: "Native" },
  ],
  awards: ["Employee of the Year — TechNova Solutions (2023)"],
  hobbies: [
    { name: "Chess", description: "Competitive online player" },
    { name: "Hiking", description: "Mountain trails and nature photography" },
  ],
  sections: [],
  raw_text: "",
  metadata: {},
  created_at: new Date().toISOString(),
};

// -----------------------------------------------------------------------------
// getDevResumeData — returns fixture data only when env flag is set
// Returns null in production; callers fall back to createDefaultResumeData()
// -----------------------------------------------------------------------------
export const getDevResumeData = () => {
  if (process.env.NEXT_PUBLIC_ENABLE_DEV_FIXTURES !== "true") return null;
  // Return a fresh copy so mutations don't bleed between renders
  return structuredClone(JOHN_DOE_RESUME);
};

export { JOHN_DOE_RESUME };
