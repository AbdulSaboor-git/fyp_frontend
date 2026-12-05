
import {
  FileText,
  ScanText,
  BarChart3,
  PenLine,
  SlidersHorizontal,
  Mail,
  MessageSquareText,
  GitCompareArrows,
  SearchCheck,
  FlaskConical,
  Lock,
} from "lucide-react";

// =============================================================================
// TOOLS - Main registry of all available tools
// =============================================================================
export const TOOLS = [
  {
    id: "resume-builder",
    name: "Resume Builder",
    tagline: "Build from scratch or import",
    description:
      "Create a polished, ATS-friendly resume using our guided editor. Start blank or import an existing file.",
    href: "/tools/resume-builder",
    icon: FileText,
    category: "resume",
    status: "available",
    accent: "#6d28d9",
    accentLight: "#f5f3ff",
    when: "When you're building from scratch or want a clean, ATS-formatted version of an existing resume.",
  },
  {
    id: "resume-parser",
    name: "Resume Parser",
    tagline: "Parse & reformat any resume — single or bulk",
    description:
      "Upload one or multiple resumes in any format. Extract every detail and reformat into a professional template. Parse single or batch up to 5 files at once.",
    href: "/tools/resume-parser",
    icon: ScanText,
    category: "resume",
    status: "available",
    accent: "#0369a1",
    when: "When you have a messy or poorly formatted resume. Also use for bulk parsing multiple CVs at once.",
    accentLight: "#f0f9ff",
  },
  {
    id: "optimize-resume",
    name: "Resume Optimizer",
    tagline: "Job-specific tailoring, automated",
    description:
      "Upload your resume and paste a job description. Get a tailored version with the right keywords, quantified bullets, and a before/after diff view.",
    href: "/tools/optimize-resume",
    icon: SlidersHorizontal,
    category: "ai",
    status: "available",
    accent: "#4338ca",
    when: "When you're applying to a specific role. Paste the job description and get a tailored version of your resume.",
    accentLight: "#eef2ff",
  },
  {
    id: "resume-quality-and-ats-score",
    name: "Resume Quality & ATS Score",
    tagline: "Review your resume's impact and compatibility",
    description:
      "Analyse job descriptions against your resume. Get an ATS compatibility score, keyword recommendations, and specific tips to boost your match score.",
    href: "/tools/resume-quality-and-ats-score",
    icon: BarChart3,
    category: "analysis",
    status: "available",
    accent: "#15803d",
    when: "Before applying to any job. Paste the job description to get a compatibility score and keyword recommendations.",
    accentLight: "#f0fdf4",
  },
  {
    id: "skill-gap-analyzer",
    name: "Skill Gap Analyzer",
    tagline: "Identify missing skills and knowledge",
    description:
      "Identify missing keywords from a job description and get smart suggestions to weave them naturally into your resume.",
    href: "/tools/skill-gap-analyzer",
    icon: GitCompareArrows,
    category: "analysis",
    status: "available",
    accent: "#b45309",
    when: "When you want to know exactly which skills a job posting wants that your resume is missing.",
    accentLight: "#fffbeb",
  },
  {
    id: "job-search-and-insights",
    name: "Job Search & Insights",
    tagline: "Match better, apply smarter",
    description:
      "Get personalised job recommendations and insights based on your resume and preferences.",
    href: "/tools/job-search-and-insights",
    icon: SearchCheck,
    category: "analysis",
    status: "beta",
    accent: "#7e22ce",
    accentLight: "#faf5ff",
    when: "When you're looking for personalised job recommendations and insights based on your resume and preferences.",
  },
  {
    id: "section-rewrite",
    name: "Section Rewriter",
    tagline: "Smarter bullets, stronger impact",
    description:
      "Paste any resume section and get AI-powered rewrites — concise, quantified, and recruiter-ready. No upload needed.",
    href: "/tools/section-rewrite",
    icon: PenLine,
    category: "resume",
    status: "available",
    accent: "#334155",
    when: "When a specific section feels weak. Paste bullets or summaries and get stronger, quantified alternatives.",
    accentLight: "#f1f5f9",
  },
  {
    id: "cover-letter",
    name: "Cover Letter Generator",
    tagline: "Tailored letters in seconds",
    description:
      "Generate a personalised cover letter from your resume and a job description. Choose your tone and export as text.",
    href: "/tools/cover-letter",
    icon: Mail,
    category: "ai",
    status: "available",
    accent: "#0f766e",
    when: "When you want to create a personalised cover letter for a specific job application.",
    accentLight: "#f0fdfa",
  },
  {
    id: "interview-prep",
    name: "Interview Prep",
    tagline: "Role-specific questions with model answers",
    description:
      "Generate targeted interview questions across technical, behavioural, role-specific, and culture categories — all with AI-crafted model answers.",
    href: "/tools/interview-prep",
    icon: MessageSquareText,
    category: "ai",
    status: "available",
    accent: "#475569",
    accentLight: "#f8fafc",
    when: "When you're preparing for an interview and want to practice with role-specific questions and model answers.",
  },
];

// =============================================================================
// TOOLS_COUNT - Total number of available tools
// =============================================================================
export const AVAILABLE_TOOLS_COUNT = TOOLS.filter(
  (tool) => tool.status === "available" || tool.status === "beta",
).length;

export const TOOLS_COUNT = TOOLS.length;

// =============================================================================
// CATEGORIES - Tool categories for filtering and display
// =============================================================================
export const CATEGORIES = [
  { id: "all", label: "All Tools" },
  { id: "resume", label: "Resume" },
  { id: "analysis", label: "Analysis" },
  { id: "ai", label: "AI Powered" },
];

// =============================================================================
// STATUS_CONFIG - Configuration for tool status badges and icons
// =============================================================================
export const STATUS_CONFIG = {
  available: { label: null, icon: null },
  beta: { label: "Beta", icon: FlaskConical },
  "coming-soon": { label: "Coming Soon", icon: Lock },
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get all tools or filter by category
 * @param {string} categoryId - Optional category ID to filter by (e.g., 'resume', 'analysis', 'ai')
 * @returns {Array} Filtered tools array
 */
export const getTools = (categoryId = null) => {
  if (!categoryId || categoryId === "all") {
    return TOOLS;
  }
  return TOOLS.filter((tool) => tool.category === categoryId);
};

/**
 * Get a single tool by ID
 * @param {string} toolId - The tool ID
 * @returns {Object|null} Tool object or null if not found
 */
export const getToolById = (toolId) => {
  return TOOLS.find((tool) => tool.id === toolId) || null;
};

/**
 * Get category label by ID
 * @param {string} categoryId - The category ID
 * @returns {string} Category label
 */
export const getCategoryLabel = (categoryId) => {
  const category = CATEGORIES.find((cat) => cat.id === categoryId);
  return category ? category.label : categoryId;
};
