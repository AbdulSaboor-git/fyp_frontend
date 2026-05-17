// =============================================================================
// templates.js — Canonical TEMPLATES registry
// Adding a new template = one object here. Zero other files change.
// =============================================================================

// Template components are imported here and ONLY here.
// All pages/hooks get templates via this registry, not direct imports.
import ResumeTemplate_1 from "@/resume_templates/ResumeTemplate_2";
import ResumeTemplate_2 from "@/resume_templates/ResumeTemplate_1";
import ResumeTemplate_3 from "@/resume_templates/ResumeTemplate_3";

// -----------------------------------------------------------------------------
// TEMPLATES — ordered list; first entry is the default
// -----------------------------------------------------------------------------
export const TEMPLATES = [
  {
    id: "classic-professional-compact",
    name: "Classic Professional Compact",
    description: "ATS-friendly single column with compact spacing",
    component: ResumeTemplate_2,
  },
  {
    id: "classic-professional",
    name: "Classic Professional",
    description: "ATS-friendly single column",
    component: ResumeTemplate_1,
  },
  {
    id: "two-column-professional-compact",
    name: "Two Column Professional Compact",
    description: "Two-column design with compact spacing",
    component: ResumeTemplate_3,
  },
  // ── Add future templates here ──────────────────────────────────────────────
  // {
  //   id: "modern-creative",
  //   name: "Modern Creative",
  //   description: "Two-column design with accent colors",
  //   component: ModernCreativeTemplate,
  // },
];

// Default template id (first in list)
export const DEFAULT_TEMPLATE_ID = TEMPLATES[0].id;

// -----------------------------------------------------------------------------
// getTemplateComponent — safe lookup with fallback to first template
// -----------------------------------------------------------------------------
export const getTemplateComponent = (id) =>
  (TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]).component;

// -----------------------------------------------------------------------------
// getTemplate — full object lookup with fallback
// -----------------------------------------------------------------------------
export const getTemplate = (id) =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
