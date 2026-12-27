"use client";

import { Modal } from "@/components/ui/components";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { Eye, CheckCircle2, Loader2 } from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  TEMPLATES,
  getTemplateComponent,
} from "@/resume_templates/hooks/templateRegistry";
import { useState, useCallback, useEffect } from "react"; // ← added useEffect

// ---------------------------------------------------------------------------
// Rich dummy data — used exclusively for the live preview modal.
// ---------------------------------------------------------------------------
const PREVIEW_DUMMY_DATA = {
  contact: {
    name: "John Doe",
    title: "Senior Software Engineer",
    email: "johndoe@email.com",
    phones: ["+92 300 1234567"],
    location: "Lahore, Pakistan",
    profiles: [
      { platform: "LinkedIn", url: "linkedin.com/in/johndoe" },
      { platform: "GitHub", url: "github.com/johndoe" },
    ],
  },
  summary:
    "Results-driven software engineer with 5+ years of experience building scalable web applications. Specialised in React, Node.js, and cloud-native architectures. Proven track record of leading cross-functional teams and delivering high-impact products on time.",
  experience: [
    {
      id: "exp-1",
      title: "Senior Software Engineer",
      company: "Systems Limited",
      location: "Lahore, Pakistan",
      date_range: { start: "Jan 2022", end: null, is_current: true },
      description: [
        "Led development of a microservices platform serving 2M+ monthly active users.",
        "Reduced API response times by 40% through query optimisation and caching strategies.",
        "Mentored a team of 4 junior engineers and conducted bi-weekly code reviews.",
      ],
      achievements: [
        "Delivered core payment module 3 weeks ahead of schedule, enabling earlier product launch.",
      ],
    },
    {
      id: "exp-2",
      title: "Software Engineer",
      company: "NetSol Technologies",
      location: "Lahore, Pakistan",
      date_range: { start: "Jun 2019", end: "Dec 2021", is_current: false },
      description: [
        "Built and maintained RESTful APIs for a fleet management SaaS product.",
        "Integrated third-party payment gateways (JazzCash, EasyPaisa) into existing platform.",
      ],
      achievements: [],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of Engineering & Technology",
      city: "Lahore",
      degree: "Bachelor of Science",
      field_of_study: "Computer Science",
      date_range: { start: "Sep 2015", end: "Jun 2019", is_current: false },
      gpa: "3.72/4.00",
      coursework: [
        "Data Structures",
        "Algorithms",
        "Database Systems",
        "Software Engineering",
      ],
    },
  ],
  skills: [
    { name: "JavaScript", category: "Programming", proficiency: "Expert" },
    { name: "TypeScript", category: "Programming", proficiency: "Expert" },
    { name: "Python", category: "Programming", proficiency: "Intermediate" },
    { name: "React.js", category: "Frontend", proficiency: "Expert" },
    { name: "Next.js", category: "Frontend", proficiency: "Expert" },
    { name: "Node.js", category: "Backend", proficiency: "Advanced" },
    { name: "PostgreSQL", category: "Database", proficiency: "Advanced" },
  ],
  tools: [
    { name: "Docker", category: "DevOps" },
    { name: "GitHub Actions", category: "DevOps" },
    { name: "AWS EC2/S3", category: "Cloud" },
    { name: "Figma", category: "Design" },
    { name: "Jira", category: "Project Management" },
  ],
  projects: [
    {
      id: "proj-1",
      name: "ResumeAI Platform",
      role: "Lead Developer",
      date: "2024",
      description:
        "Full-stack AI-powered career tools platform with resume parsing, skill gap analysis, and ATS scoring.",
      technologies: ["Next.js 15", "FastAPI", "PostgreSQL", "Puppeteer"],
      url: "resumeai.pk",
      github: "github.com/johndoe/resumeai",
      highlights: [
        "Processed 10,000+ resumes with 94% parsing accuracy.",
        "Built a semantic job-matching engine using sentence-transformers.",
      ],
    },
    {
      id: "proj-2",
      name: "Fleet Tracker Dashboard",
      role: "Frontend Lead",
      date: "2021",
      description:
        "Real-time vehicle tracking dashboard with live map, alerts, and reporting.",
      technologies: ["React", "Mapbox GL", "Socket.io", "Express"],
      url: null,
      github: "github.com/johndoe/fleet-tracker",
      highlights: [],
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "Mar 2023",
      expiry_date: "Mar 2026",
      credential_id: "AWS-SAA-C03-12345",
      url: "verify.aws.amazon.com/12345",
    },
  ],
  languages: [
    { language: "Urdu", proficiency: "Native" },
    { language: "English", proficiency: "Fluent" },
    { language: "Punjabi", proficiency: "Native" },
  ],
  awards: [
    "Dean's Honours List — UET Lahore (2017, 2018, 2019)",
    "Best Final Year Project Award — Department of CS, UET Lahore (2019)",
  ],
  achievements: [
    "Speaker at PyCon Pakistan 2022 — 'Scaling Django for 1M users'",
  ],
  hobbies: [
    {
      name: "Open Source Contribution",
      description: "Regular contributor to Next.js ecosystem",
    },
    {
      name: "Technical Writing",
      description: "Dev.to blogger with 5k+ followers",
    },
  ],
  publications: [],
  volunteer: [
    {
      id: "vol-1",
      organization: "Google Developer Student Club — UET",
      role: "Lead",
      date_range: { start: "Sep 2018", end: "Jun 2019", is_current: false },
      description:
        "Organised monthly workshops on web development for 200+ students.",
      achievements: [],
    },
  ],
};

// ---------------------------------------------------------------------------
// Template thumbnail
// ---------------------------------------------------------------------------
function TemplateThumbnail({ template, isSelected }) {
  const isTwoCol = template.tags?.includes("two-column");
  const isModern = template.tags?.includes("modern");

  return (
    <div className="absolute inset-0 p-3">
      <div className="bg-white h-full rounded-md shadow-inner p-2.5 overflow-hidden flex flex-col gap-1.5">
        <div
          className={`h-2.5 rounded-sm ${isModern ? "bg-violet-600" : "bg-gray-900"}`}
          style={{ width: "55%" }}
        />
        <div
          className="h-1.5 bg-gray-500 rounded-sm"
          style={{ width: "40%" }}
        />
        <div className="flex gap-1.5 mt-0.5">
          <div className="h-1 bg-gray-300 rounded-sm w-16" />
          <div className="h-1 bg-gray-300 rounded-sm w-12" />
          <div className="h-1 bg-gray-300 rounded-sm w-14" />
        </div>
        <div
          className={`h-px mt-0.5 ${isModern ? "bg-violet-400" : "bg-gray-800"}`}
        />

        {isTwoCol ? (
          <div className="flex gap-1.5 flex-1 mt-0.5">
            <div className="flex-[2] flex flex-col gap-1">
              {[80, 70, 90, 60, 75].map((w, i) => (
                <div
                  key={i}
                  className="h-1 bg-gray-200 rounded-sm"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
            <div className="flex-1 flex flex-col gap-1">
              {[70, 60, 80, 55].map((w, i) => (
                <div
                  key={i}
                  className="h-1 bg-gray-300 rounded-sm"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1 mt-0.5 flex-1">
            <div className="h-1.5 bg-gray-700 rounded-sm w-20 mt-1" />
            <div className="h-px bg-gray-600 w-full" />
            {[90, 75, 85, 70].map((w, i) => (
              <div
                key={i}
                className="h-1 bg-gray-200 rounded-sm"
                style={{ width: `${w}%` }}
              />
            ))}
            <div className="h-1.5 bg-gray-700 rounded-sm w-16 mt-1" />
            <div className="h-px bg-gray-600 w-full" />
            {[80, 65].map((w, i) => (
              <div
                key={i}
                className="h-1 bg-gray-200 rounded-sm"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PreviewScaler
// ---------------------------------------------------------------------------
function PreviewScaler({ children }) {
  const TEMPLATE_WIDTH_PX = 816;
  const TARGET_WIDTH = 780;
  const scale = TARGET_WIDTH / (TEMPLATE_WIDTH_PX + 80);

  return (
    <div
      style={{
        width: `${TARGET_WIDTH}px`,
        overflow: "visible",
        margin: "0 auto",
      }}
      className=""
    >
      <div
        style={{
          transformOrigin: "top left",
          transform: `scale(${scale})`,
          width: `${TEMPLATE_WIDTH_PX}px`,
        }}
        className=""
      >
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PreviewModal — FIXED: uses useEffect instead of misused useState for loading
// ---------------------------------------------------------------------------
function PreviewModal({ template, onClose }) {
  useBodyScrollLock(Boolean(template), onClose);
  const [TemplateComponent, setTemplateComponent] = useState(null);
  const [error, setError] = useState(false);

  // ✅ FIXED: useEffect runs the async load correctly on mount / template change.
  // The old code used useState(() => {...}) which only runs the initialiser once
  // synchronously — async work inside it is silently dropped, so the component
  // was set but React never re-rendered with it.
  useEffect(() => {
    if (!template) return;

    // Reset state when template changes so stale component isn't shown
    setTemplateComponent(null);
    setError(false);

    let cancelled = false;
    getTemplateComponent(template.id)
      .then((comp) => {
        if (!cancelled) setTemplateComponent(() => comp);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [template?.id]);

  return (
    <AnimatePresence>
      {template && (
        <>
          <Motion.div
            key="preview-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-[9999] flex items-start justify-center overflow-y-auto py-8"
            onClick={onClose}
          >
            <Motion.div
              key="preview-panel"
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative bg-gray-100 rounded-2xl shadow-2xl overflow-hidden mx-4"
              style={{ width: "min(900px, 95vw)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-gray-200">
                <div>
                  <h3 className="font-bold text-gray-900 text-base">
                    {template.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {template.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {template.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium uppercase tracking-wide"
                    >
                      {tag}
                    </span>
                  ))}
                  <button
                    onClick={onClose}
                    className="ml-3 w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors text-sm font-bold"
                    aria-label="Close preview"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Template render area */}
              <div
                className="overflow-y-auto p-6"
                style={{ maxHeight: "80vh" }}
              >
                {error ? (
                  <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
                    Failed to load template preview.
                  </div>
                ) : !TemplateComponent ? (
                  <div className="flex items-center justify-center h-64 gap-2 text-gray-400 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading preview…
                  </div>
                ) : (
                  <PreviewScaler>
                    <div className="bg-white p-[0.5in] w-fit shadow-lg shadow-black/20">
                      <TemplateComponent resumeData={PREVIEW_DUMMY_DATA} />
                    </div>
                  </PreviewScaler>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-2.5 bg-white border-t border-gray-100 text-xs text-gray-400 text-center">
                This preview uses sample data. Your actual resume content will
                appear when selected.
              </div>
            </Motion.div>
          </Motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Main TemplateSelectorModal
// ---------------------------------------------------------------------------
export default function TemplateSelectorModal({
  isOpen,
  onClose,
  selectedTemplate,
  onSelectTemplate,
  size = "lg",
}) {
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const sizeClasses = {
    sm: "md:grid-cols-2",
    md: "md:grid-cols-3",
    lg: "md:grid-cols-4",
    xl: "md:grid-cols-5",
  };

  const handleSelectTemplate = (templateId) => {
    onSelectTemplate(templateId);
    onClose();
  };

  return (
    <>
      <Modal
        size={size}
        isOpen={isOpen}
        onClose={onClose}
        title="Choose Resume Template"
        subtitle="Select a template for your resume. Click Preview to see a full live render before choosing."
      >
        <div className="space-y-4">
          <div className={`grid grid-cols-2 ${sizeClasses[size]} gap-4`}>
            {TEMPLATES.map((template, idx) => {
              const isSelected = selectedTemplate === template.id;

              return (
                <Motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`group flex flex-col bg-white relative overflow-hidden rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? "border-purple-600 shadow-md ring-2 ring-purple-200"
                      : "border-gray-200 hover:border-purple-400 hover:shadow-md"
                  }`}
                >
                  <div className="aspect-[8.5/11] bg-gray-100 relative overflow-hidden">
                    <TemplateThumbnail
                      template={template}
                      isSelected={isSelected}
                    />

                    {isSelected && (
                      <Motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Selected
                      </Motion.div>
                    )}

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewTemplate(template);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 flex items-center gap-1.5 px-3 py-1.5 bg-white text-gray-800 rounded-lg text-xs font-semibold shadow-lg hover:bg-purple-50 hover:text-purple-700"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-white border-t flex flex-col gap-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
                        {template.name}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                        {template.description}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setPreviewTemplate(template)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-purple-400 hover:text-purple-700 text-xs font-medium transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        Preview
                      </button>

                      <button
                        onClick={() => handleSelectTemplate(template.id)}
                        className={`flex-1 flex items-center justify-center px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isSelected
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-purple-600 hover:text-white"
                        }`}
                      >
                        {isSelected ? "Selected" : "Select"}
                      </button>
                    </div>
                  </div>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </Modal>

      <PreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
      />
    </>
  );
}
