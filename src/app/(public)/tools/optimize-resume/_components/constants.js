// =============================================================================
// optimize-resume/_components/constants.js
// All stage/mode enums, step definitions, grade configs, and pure utilities.
// =============================================================================

import {
  Tag, FileText, PenLine, Target, GitCompareArrows, BarChart3,
  AlignLeft, Shield, Star, ScanText, Briefcase,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Stage / Mode
// ---------------------------------------------------------------------------
export const STAGE = {
  INPUT: "input",
  REVIEW: "review",
  OPTIMIZING: "optimizing",
  RESULTS: "results",
};

export const MODE = {
  GENERAL: "general",
  JOB_SPECIFIC: "job_specific",
};

// ---------------------------------------------------------------------------
// Optimizing steps (shown in OptimizingScreen)
// ---------------------------------------------------------------------------
export const OPTIMIZATION_STEPS = [
  { id: "extract", label: "Extracting keywords from job description", icon: Tag, color: "#6366f1" },
  { id: "analyse", label: "Analysing your resume content", icon: FileText, color: "#0ea5e9" },
  { id: "rewrite", label: "Rewriting bullets with action verbs + metrics", icon: PenLine, color: "#6d28d9" },
  { id: "tailor", label: "Tailoring summary to the target role", icon: Target, color: "#f59e0b" },
  { id: "merge", label: "Merging optimised content into your resume", icon: GitCompareArrows, color: "#10b981" },
  { id: "score", label: "Calculating before & after ATS scores", icon: BarChart3, color: "#ec4899" },
];

export const GENERAL_STEPS = [
  { id: "analyse", label: "Analysing your resume for improvement areas", icon: FileText, color: "#6366f1" },
  { id: "rewrite", label: "Rewriting bullets with action verbs + metrics", icon: PenLine, color: "#6d28d9" },
  { id: "summary", label: "Crafting a stronger professional summary", icon: AlignLeft, color: "#b45309" },
  { id: "merge", label: "Merging optimised content into your resume", icon: GitCompareArrows, color: "#10b981" },
  { id: "score", label: "Calculating before & after quality scores", icon: BarChart3, color: "#ec4899" },
];

// ---------------------------------------------------------------------------
// ATS grading
// ---------------------------------------------------------------------------
export const GRADE_CONFIG = {
  "A+": { color: "#10b981", bg: "#d1fae5", ring: "#6ee7b7", text: "Excellent" },
  A: { color: "#10b981", bg: "#d1fae5", ring: "#6ee7b7", text: "Very Good" },
  B: { color: "#7c3aed", bg: "#ede9fe", ring: "#c4b5fd", text: "Good" },
  C: { color: "#f59e0b", bg: "#fef3c7", ring: "#fcd34d", text: "Needs Work" },
  D: { color: "#ef4444", bg: "#fee2e2", ring: "#fca5a5", text: "Poor" },
  F: { color: "#dc2626", bg: "#fee2e2", ring: "#fca5a5", text: "Critical" },
};

export const SEVERITY_CONFIG = {
  critical: { color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
  warning: { color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
  info: { color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
};

export const DIM_ICONS = {
  contact: FileText,
  sections: BarChart3,
  format: Shield,
  content: Star,
  parse_rate: ScanText,
  experience: Briefcase,
  keywords: Target,
};

// ---------------------------------------------------------------------------
// buildDiffSections — pure utility, no React
// ---------------------------------------------------------------------------
export function buildDiffSections(before, after, changeMap) {
  if (!changeMap) return [];
  const sections = [];

  if (changeMap.summary === 1) {
    sections.push({
      key: "summary",
      type: "scalar",
      label: "Professional Summary",
      before: before.summary || "",
      after: after.summary || "",
    });
  }

  (changeMap.experience || []).forEach((cm, i) => {
    const orig = before.experience?.[i];
    const opt = after.experience?.[i];
    if (!orig || !opt) return;
    const label = `${orig.title || "Role"} at ${orig.company || ""}`;
    if (cm.description === 1)
      sections.push({
        key: `exp_${i}_desc`, type: "list", label: `${label} — Bullets`,
        section: "experience", itemIdx: i, field: "description",
        before: orig.description || [], after: opt.description || [],
      });
    if (cm.achievements === 1)
      sections.push({
        key: `exp_${i}_ach`, type: "list", label: `${label} — Achievements`,
        section: "experience", itemIdx: i, field: "achievements",
        before: orig.achievements || [], after: opt.achievements || [],
      });
  });

  (changeMap.projects || []).forEach((cm, i) => {
    const orig = before.projects?.[i];
    const opt = after.projects?.[i];
    if (!orig || !opt) return;
    const label = `Project: ${orig.name || `#${i + 1}`}`;
    if (cm.description === 1)
      sections.push({
        key: `proj_${i}_desc`, type: "scalar", label: `${label} — Description`,
        section: "projects", itemIdx: i, field: "description",
        before: orig.description || "", after: opt.description || "",
      });
    if (cm.highlights === 1)
      sections.push({
        key: `proj_${i}_hl`, type: "list", label: `${label} — Highlights`,
        section: "projects", itemIdx: i, field: "highlights",
        before: orig.highlights || [], after: opt.highlights || [],
      });
  });

  return sections;
}
