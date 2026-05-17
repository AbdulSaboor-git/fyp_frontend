// =============================================================================
// templateRegistry.js — Resume template registry (5 templates)
// =============================================================================

const TEMPLATE_REGISTRY = [
  {
    id: "usa-ats-standard",
    name: "USA Resume",
    description:
      "US-market ATS resume: achievement-forward, skills-first, concise single-column. No DOB/photo. Calibri/Arial sans-serif.",
    tags: ["usa", "ats", "single-column", "achievement-forward"],
    load: () => import("@/resume_templates/ResumeTemplate_USA"),
  },
  {
    id: "uk-professional-cv",
    name: "UK CV",
    description:
      "British-style CV: Personal Profile header, Employment History → Education order, A4 page, serif font. References line included.",
    tags: ["uk", "cv", "single-column", "serif", "a4"],
    load: () => import("@/resume_templates/ResumeTemplate_UK"),
  },
  {
    id: "pakistan-professional-cv",
    name: "Pakistan CV",
    description:
      "Pakistani/South Asian CV: centered header, Career Objective, formal serif, optional personal info block (DOB/CNIC/marital status).",
    tags: ["pakistan", "south-asia", "cv", "single-column", "formal"],
    load: () => import("@/resume_templates/ResumeTemplate_Pakistan"),
  },
  {
    id: "simple-two-column",
    name: "Simple 2 Column",
    description:
      "Clean neutral two-column layout: skills/certifications sidebar, experience/education in main. No color, pure grayscale. ATS-safe.",
    tags: ["two-column", "simple", "grayscale", "ats"],
    load: () => import("@/resume_templates/ResumeTemplate_Simple2Col"),
  },
  {
    id: "modern-colored-two-column",
    name: "Modern Colored 2 Column",
    description:
      "Contemporary two-column with deep navy accent sidebar. Full-width color header banner, white main column. Bold, visual, ATS-compatible.",
    tags: ["two-column", "modern", "color", "navy", "premium"],
    load: () => import("@/resume_templates/ResumeTemplate_Modern2Col"),
  },
];

export const DEFAULT_TEMPLATE_ID = TEMPLATE_REGISTRY[0].id;
export const TEMPLATES = TEMPLATE_REGISTRY.map(({ id, name, description, tags }) => ({ id, name, description, tags }));
export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

export async function getTemplateComponent(id) {
  const entry = TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
  const mod = await entry.load();
  return mod.default ?? Object.values(mod)[0];
}

const _componentCache = new Map();

export function getTemplateComponentSync(id) {
  if (_componentCache.has(id)) return _componentCache.get(id);
  const entry = TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
  entry.load().then((mod) => {
    _componentCache.set(id, mod.default ?? Object.values(mod)[0]);
  });
  if (_componentCache.has(DEFAULT_TEMPLATE_ID)) {
    return _componentCache.get(DEFAULT_TEMPLATE_ID);
  }
  return null;
}

export function useTemplateComponent(id) {
  const { useState, useEffect } = require("react");
  const [component, setComponent] = useState(() => _componentCache.get(id) ?? null);
  useEffect(() => {
    let cancelled = false;
    const cached = _componentCache.get(id);
    if (cached) {
      setComponent(() => cached);
      return;
    }
    getTemplateComponent(id).then((comp) => {
      _componentCache.set(id, comp);
      if (!cancelled) setComponent(() => comp);
    });
    return () => { cancelled = true; };
  }, [id]);
  return component;
}
