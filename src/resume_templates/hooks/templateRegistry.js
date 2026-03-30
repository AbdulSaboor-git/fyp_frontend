// =============================================================================
// templateRegistry.js — Single source of truth for all resume templates
//
// HOW TO ADD A NEW TEMPLATE (the only file you ever touch):
//   1. Create your component at resume_templates/ResumeTemplate_N.jsx
//   2. Add one entry to TEMPLATE_REGISTRY below
//   Done. Zero other files change.
//
// ARCHITECTURE:
//   - TEMPLATE_REGISTRY: maps id → { metadata + dynamic loader fn }
//   - Dynamic loaders: () => import(...) — lazy, cached by webpack/Node.js
//     Works in both browser (Next.js) and Node.js (API route / server)
//   - Components are never statically imported here — this file is safe
//     to import from API routes without triggering Next.js 15 build errors
//
// DB-DRIVEN TEMPLATES (future):
//   When templates come from a DB/CMS, replace TEMPLATE_REGISTRY with a
//   fetchTemplateRegistry() async function that:
//     - Fetches metadata from your API
//     - Maps each record to { ...metadata, load: () => import(record.path) }
//   getTemplateComponent() and TEMPLATES already handle async — zero
//   changes needed in any consumer file.
// =============================================================================

// -----------------------------------------------------------------------------
// TEMPLATE_REGISTRY — add new templates here and ONLY here
//
// Each entry:
//   id:          unique string, used everywhere as the template identifier
//   name:        display name shown in TemplateSelectorModal
//   description: short description shown in TemplateSelectorModal
//   load:        () => dynamic import of the component file
//                Must return a module with a default export (the component)
// -----------------------------------------------------------------------------
const TEMPLATE_REGISTRY = [
  {
    id: "classic-professional-compact",
    name: "Classic Professional Compact",
    description: "ATS-friendly single column with compact spacing",
    load: () => import("@/resume_templates/ResumeTemplate_2"),
  },
  {
    id: "classic-professional",
    name: "Classic Professional",
    description: "ATS-friendly single column",
    load: () => import("@/resume_templates/ResumeTemplate_1"),
  },
  {
    id: "two-column-professional-compact",
    name: "Two Column Professional Compact",
    description: "Two-column design with compact spacing",
    load: () => import("@/resume_templates/ResumeTemplate_3"),
  },
  // ── Add future templates here ──────────────────────────────────────────────
  // {
  //   id: "modern-minimal",
  //   name: "Modern Minimal",
  //   description: "Clean single column with accent colors",
  //   load: () => import("@/app/(protected)/optimize-resume/resume_templates/ResumeTemplate_4"),
  // },
];

// -----------------------------------------------------------------------------
// DEFAULT_TEMPLATE_ID — first entry is always the default
// -----------------------------------------------------------------------------
export const DEFAULT_TEMPLATE_ID = TEMPLATE_REGISTRY[0].id;

// -----------------------------------------------------------------------------
// TEMPLATES — metadata-only array for UI (TemplateSelectorModal, pickers)
// No components, safe to use anywhere including client components.
// -----------------------------------------------------------------------------
export const TEMPLATES = TEMPLATE_REGISTRY.map(({ id, name, description }) => ({
  id,
  name,
  description,
}));

// -----------------------------------------------------------------------------
// getTemplate — full metadata object for one template (no component)
// -----------------------------------------------------------------------------
export const getTemplate = (id) =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

// -----------------------------------------------------------------------------
// getTemplateComponent — async, returns the React component for a given id
//
// Uses the dynamic loader from TEMPLATE_REGISTRY.
// webpack/Node.js caches the module after first load — no repeated imports.
//
// Usage:
//   const Component = await getTemplateComponent("classic-professional");
//   renderToStaticMarkup(createElement(Component, { resumeData }));
//
// Or in a React component (client-side):
//   const [Component, setComponent] = useState(null);
//   useEffect(() => {
//     getTemplateComponent(selectedTemplate).then(setComponent);
//   }, [selectedTemplate]);
// -----------------------------------------------------------------------------
export async function getTemplateComponent(id) {
  const entry =
    TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
  const mod = await entry.load();
  // Support both default exports and named exports
  return mod.default ?? Object.values(mod)[0];
}

// -----------------------------------------------------------------------------
// getTemplateComponentSync — synchronous version for client-side use
//
// Returns null until the component is loaded. Use with useTemplateComponent()
// hook below for clean React integration.
//
// NOT suitable for API routes — use getTemplateComponent() (async) there.
// -----------------------------------------------------------------------------
const _componentCache = new Map();

export function getTemplateComponentSync(id) {
  if (_componentCache.has(id)) return _componentCache.get(id);

  const entry =
    TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
  // Kick off the load and cache the result when it arrives
  entry.load().then((mod) => {
    _componentCache.set(id, mod.default ?? Object.values(mod)[0]);
  });

  // Return cached default while loading (avoids blank flash for common case)
  if (_componentCache.has(DEFAULT_TEMPLATE_ID)) {
    return _componentCache.get(DEFAULT_TEMPLATE_ID);
  }

  return null;
}

// -----------------------------------------------------------------------------
// useTemplateComponent — React hook for client components
//
// Loads the component asynchronously and re-renders when ready.
// Returns the component (or null while loading).
//
// Usage:
//   const TemplateComponent = useTemplateComponent(selectedTemplate);
//   if (!TemplateComponent) return <Spinner />;
//   return <TemplateComponent resumeData={resumeData} />;
// -----------------------------------------------------------------------------
// Note: this hook is defined here but only works in client components.
// Import it only in "use client" files.
export function useTemplateComponent(id) {
  // Inline the hook logic using React — imported lazily to keep this file
  // importable from both server and client contexts without bundler errors.
  // If you get issues, move this hook to a separate useTemplateComponent.js file.
  const { useState, useEffect } = require("react");

  const [component, setComponent] = useState(
    () => _componentCache.get(id) ?? null,
  );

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
    return () => {
      cancelled = true;
    };
  }, [id]);

  return component;
}
