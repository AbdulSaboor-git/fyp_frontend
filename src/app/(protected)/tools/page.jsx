"use client";

// =============================================================================
// /tools/page.jsx — Tools Hub
//
// 📁 Place at: src/app/(protected)/tools/page.jsx
//
// Lists all available tools. Each card links to its route.
// Status: "available" | "coming-soon" | "beta"
// Category: used for filtering
// =============================================================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Zap,
  BarChart3,
  Search,
  Wand2,
  ArrowRight,
  Sparkles,
  Lock,
  FlaskConical,
  LayoutGrid,
  SlidersHorizontal,
  FileBadge,
  SearchCheck,
  GitCompareArrows,
} from "lucide-react";
import Header from "@/components/layout/header";
import { BackButton, PathTrack } from "@/components/ui/components";
import { IoBag } from "react-icons/io5";
import { getUserProfile } from "@/lib/auth";

// =============================================================================
// TOOLS REGISTRY — add new tools here only
// =============================================================================
const TOOLS = [
  {
    id: "resume-optimizer",
    name: "Resume Optimizer",
    tagline: "Job-specific tailoring, automated",
    description:
      "Upload your master resume and a job description. Get a tailored version with the right keywords and tone.",
    href: "/tools/resume-optimizer",
    icon: SlidersHorizontal,
    category: "ai",
    status: "coming-soon",
    accent: "#6366f1", // indigo
    accentLight: "#e0e7ff",
  },
  {
    id: "resume-builder",
    name: "Resume Builder",
    tagline: "Build from scratch or import",
    description:
      "Create a polished, ATS-friendly resume using our guided editor. Start blank or import an existing file.",
    href: "/tools/resume-builder",
    icon: FileText,
    category: "resume",
    status: "beta",
    accent: "#7c3aed", // violet
    accentLight: "#ede9fe",
  },
  {
    id: "resume-parser-single",
    name: "Resume Parser",
    tagline: "Parse & reformat any resume",
    description:
      "Upload a resume in any format. We extract every detail and reformat it into your chosen professional template.",
    href: "/tools/resume-parser/single",
    icon: Zap,
    category: "resume",
    status: "available",
    accent: "#0ea5e9", // sky
    accentLight: "#e0f2fe",
  },
  {
    id: "resume-parser-bulk",
    name: "Bulk Resume Parser",
    tagline: "Process up to 5 resumes at once",
    description:
      "Parse multiple resumes simultaneously. Ideal for recruiters standardising candidate files before review.",
    href: "/tools/resume-parser/bulk",
    icon: LayoutGrid,
    category: "resume",
    status: "available",
    accent: "#8b5cf6", // purple
    accentLight: "#ede9fe",
  },
  {
    id: "job-search-and-insights",
    name: "Job Search And Insights",
    tagline: "Match better, apply smarter",
    description:
      "Get personalized job recommendations and insights based on your resume and preferences.",
    href: "/tools/job-search-and-insights",
    icon: SearchCheck,
    category: "analysis",
    status: "available",
    accent: "#AC43B2", // purple
    accentLight: "#F4E6F4",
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
    accent: "#3C9E3A", // green
    accentLight: "#EAF4EA",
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
    accent: "#f59e0b", // amber
    accentLight: "#fef3c7",
  },
  {
    id: "ai-rewrite",
    name: "AI Resume Rewriter",
    tagline: "Smarter bullets, stronger impact",
    description:
      "Paste any resume section and get AI-powered rewrites that are concise, quantified, and recruiter-ready.",
    href: "/tools/ai-rewrite",
    icon: Wand2,
    category: "ai",
    status: "coming-soon",
    accent: "#ec4899", // pink
    accentLight: "#fce7f3",
  },
  {
    id: "cover-letter",
    name: "Cover Letter Generator",
    tagline: "Tailored letters in seconds",
    description:
      "Generate a personalised cover letter from your resume and a job description. Edit and export as PDF.",
    href: "/tools/cover-letter",
    icon: Sparkles,
    category: "ai",
    status: "coming-soon",
    accent: "#f97316", // orange
    accentLight: "#ffedd5",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Tools" },
  { id: "resume", label: "Resume" },
  { id: "analysis", label: "Analysis" },
  { id: "ai", label: "AI Powered" },
];

const STATUS_CONFIG = {
  available: { label: null, icon: null },
  beta: { label: "Beta", icon: FlaskConical },
  "coming-soon": { label: "Coming Soon", icon: Lock },
};

// =============================================================================
// ToolCard
// =============================================================================
function ToolCard({ tool, index }) {
  const router = useRouter();
  const isAvailable = tool.status === "available" || tool.status === "beta";
  const StatusIcon = STATUS_CONFIG[tool.status]?.icon;
  const statusLabel = STATUS_CONFIG[tool.status]?.label;
  const Icon = tool.icon;

  const handleClick = () => {
    if (isAvailable) router.push(tool.href);
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={handleClick}
      className={`group relative bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${
        isAvailable
          ? "cursor-pointer hover:shadow-xl hover:-translate-y-1 hover:border-gray-200"
          : "opacity-70 cursor-default"
      }`}
    >
      {/* Top accent strip */}
      <div className="h-1 w-full" style={{ backgroundColor: tool.accent }} />

      <div className="p-6">
        {/* Icon + status */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: tool.accentLight }}
          >
            <Icon className="w-6 h-6" style={{ color: tool.accent }} />
          </div>

          {statusLabel && (
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: tool.accentLight,
                color: tool.accent,
              }}
            >
              {StatusIcon && <StatusIcon className="w-3 h-3" />}
              {statusLabel}
            </span>
          )}
        </div>

        {/* Text */}
        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">
          {tool.name}
        </h3>
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-3"
          style={{ color: tool.accent }}
        >
          {tool.tagline}
        </p>
        <p className="text-sm text-gray-500 leading-relaxed">
          {tool.description}
        </p>

        {/* CTA */}
        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
          {isAvailable ? (
            <span
              className="inline-flex items-center gap-1.5 text-sm font-semibold transition-all duration-200 group-hover:gap-2.5"
              style={{ color: tool.accent }}
            >
              Open tool
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          ) : (
            <span className="text-sm font-medium text-gray-400">
              Not available yet
            </span>
          )}

          {/* Category pill */}
          <span className="text-xs text-gray-400 capitalize bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
            {tool.category}
          </span>
        </div>
      </div>
    </Motion.div>
  );
}

// =============================================================================
// Main Page
// =============================================================================
export default function ToolsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const filtered = TOOLS.filter(
    (t) => activeCategory === "all" || t.category === activeCategory,
  );
  const sorted = [...filtered].sort((a, b) => {
    const statusOrder = { available: 0, beta: 1, "coming-soon": 2 };
    return statusOrder[a.status] - statusOrder[b.status];
  });

  const availableCount = TOOLS.filter(
    (t) => t.status === "available" || t.status === "beta",
  ).length;

  const path = [
    { label: "Home", onClick: () => router.push("/") },
    { label: "Tools" },
  ];

  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) {
        setUser(data);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Header user={user} />

      {/* Hero */}
      <div className="relative overflow-hidden border-b border-gray-100 bg-white">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,0,0,1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Radial glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(ellipse, #7c3aed 0%, transparent 60%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 py-16 text-center">
          <PathTrack path={path} />

          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Label */}
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              {availableCount} tools available now
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-none mb-4">
              Your career,{" "}
              <span className="relative">
                <span
                  className="relative z-10 text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                  }}
                >
                  accelerated
                </span>
                <span
                  className="absolute bottom-1 left-0 right-0 h-3 opacity-20 rounded-sm -z-0"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                  }}
                />
              </span>
            </h1>

            <p className="text-gray-500 text-lg max-w-xl mx-auto leading-relaxed">
              A suite of AI-powered tools to build, parse, optimise, and tailor
              your resume for every opportunity.
            </p>
          </Motion.div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Category filter */}
        <Motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex items-center gap-2 mb-8 flex-wrap"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                activeCategory === cat.id
                  ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-gray-900"
              }`}
            >
              {cat.label}
              {cat.id !== "all" && (
                <span
                  className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                    activeCategory === cat.id
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {TOOLS.filter((t) => t.category === cat.id).length}
                </span>
              )}
            </button>
          ))}

          <span className="ml-auto text-xs text-gray-400 font-medium hidden sm:block">
            {filtered.length} tool{filtered.length !== 1 ? "s" : ""}
          </span>
        </Motion.div>

        {/* Tools grid */}
        <AnimatePresence mode="wait">
          <Motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {sorted.map((tool, idx) => (
              <ToolCard key={tool.id} tool={tool} index={idx} />
            ))}
          </Motion.div>
        </AnimatePresence>

        {/* Coming soon note */}
        <Motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-gray-400 mt-12"
        >
          More tools shipping soon. Built for job seekers, recruiters, and
          career coaches.
        </Motion.p>
      </div>
    </div>
  );
}
