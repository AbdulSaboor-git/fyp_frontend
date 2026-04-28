// =============================================================================
// schema.js — Canonical resume data shape, defaults, UUID, and parser normalizer
// Shared across: resume builder, single parser, bulk parser
// =============================================================================

// -----------------------------------------------------------------------------
// UUID Generator (RFC 4122 v4 compliant, matches Python uuid4 output format)
// -----------------------------------------------------------------------------
export const generateUUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

// -----------------------------------------------------------------------------
// DEFAULT_RESUME_DATA — blank resume, safe to mutate (always call via factory)
// -----------------------------------------------------------------------------
export const createDefaultResumeData = () => ({
  resume_id: generateUUID(),
  source_file: null,
  contact: {
    name: "",
    title: "",
    email: "",
    phones: [],
    location: "",
    profiles: [],
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  tools: [],
  projects: [],
  certifications: [],
  achievements: [],
  publications: [],
  volunteer: [],
  languages: [],
  awards: [],
  hobbies: [],
  sections: [],
  raw_text: "",
  metadata: {},
  created_at: new Date().toISOString(),
});

// -----------------------------------------------------------------------------
// ITEM_TEMPLATES — blank item shapes for each addable section
// Always spread these when adding to avoid shared references
// -----------------------------------------------------------------------------
export const ITEM_TEMPLATES = {
  job: () => ({
    id: generateUUID(),
    title: "",
    company: "",
    location: "",
    date_range: { start: "", end: "", is_current: false },
    description: [],
    achievements: [],
    raw_block: null,
    confidence: null,
  }),
  education: () => ({
    id: generateUUID(),
    institution: "",
    city: "",
    degree: "",
    field_of_study: "",
    date_range: { start: "", end: "", is_current: false },
    gpa: "",
    coursework: [],
    raw_block: null,
    confidence: null,
  }),
  skill: () => ({ name: "", category: "", proficiency: "" }),
  tool: () => ({ name: "", category: "" }),
  project: () => ({
    id: generateUUID(),
    name: "",
    description: "",
    technologies: [],
    url: "",
    github: "",
    date: "",
    role: "",
    highlights: [],
    raw_block: null,
  }),
  certification: () => ({
    id: generateUUID(),
    name: "",
    issuer: "",
    date: "",
    expiry_date: "",
    credential_id: "",
    url: "",
    raw_block: null,
  }),
  language: () => ({ language: "", proficiency: "" }),
  publication: () => ({
    id: generateUUID(),
    title: "",
    authors: [],
    venue: "",
    date: "",
    url: "",
    doi: "",
  }),
  volunteer: () => ({
    id: generateUUID(),
    organization: "",
    role: "",
    date_range: { start: "", end: "", is_current: false },
    description: "",
    achievements: [],
  }),
  hobby: () => ({ name: "", description: "" }),
  profile: () => ({ platform: "", url: "" }),
};

// -----------------------------------------------------------------------------
// normalizeParserOutput — sanitizes raw parser JSON → safe resumeData shape
// Ensures every array exists so form components never crash on undefined.map()
// -----------------------------------------------------------------------------
export const normalizeParserOutput = (parsed) => {
  const ensure = (v, fallback = []) => (Array.isArray(v) ? v : fallback);
  const ensureStr = (v) => (typeof v === "string" ? v : "");

  return {
    resume_id: parsed.resume_id || generateUUID(),
    source_file: parsed.source_file || null,
    contact: {
      name: ensureStr(parsed.contact?.name),
      title: ensureStr(parsed.contact?.title),
      email: ensureStr(parsed.contact?.email),
      phones: ensure(parsed.contact?.phones),
      location: ensureStr(parsed.contact?.location),
      profiles: ensure(parsed.contact?.profiles),
    },
    summary: ensureStr(parsed.summary),
    experience: ensure(parsed.experience),
    education: ensure(parsed.education),
    skills: ensure(parsed.skills),
    tools: ensure(parsed.tools),
    projects: ensure(parsed.projects),
    certifications: ensure(parsed.certifications),
    achievements: ensure(parsed.achievements),
    publications: ensure(parsed.publications),
    volunteer: ensure(parsed.volunteer),
    languages: ensure(parsed.languages),
    awards: ensure(parsed.awards),
    hobbies: ensure(parsed.hobbies),
    sections: [],
    raw_text: "",
    metadata: parsed.metadata || {},
    created_at: parsed.created_at || new Date().toISOString(),
  };
};

// -----------------------------------------------------------------------------
// deriveExpandedSections — auto-expands sections that have data after import
// -----------------------------------------------------------------------------
export const deriveExpandedSections = (data) => ({
  contact: !!(data.contact?.name || data.contact?.email),
  summary: !!data.summary,
  experience: data.experience?.length > 0,
  education: data.education?.length > 0,
  skills: data.skills?.length > 0,
  tools: data.tools?.length > 0,
  projects: data.projects?.length > 0,
  certifications: data.certifications?.length > 0,
  languages: data.languages?.length > 0,
  awards: data.awards?.length > 0,
  achievements: data.achievements?.length > 0,
  publications: data.publications?.length > 0,
  volunteer: data.volunteer?.length > 0,
  hobbies: data.hobbies?.length > 0,
});

// -----------------------------------------------------------------------------
// DEFAULT_EXPANDED_SECTIONS — all collapsed except contact
// -----------------------------------------------------------------------------
export const DEFAULT_EXPANDED_SECTIONS = {
  contact: true,
  summary: false,
  experience: false,
  education: false,
  skills: false,
  tools: false,
  projects: false,
  certifications: false,
  languages: false,
  awards: false,
  achievements: false,
  publications: false,
  volunteer: false,
  hobbies: false,
};
