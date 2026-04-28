"use client";

// =============================================================================
// /tools/resume-parser/page.jsx — Resume Parser Landing Page
// 📁 src/app/(public)/tools/resume-parser/page.jsx
// =============================================================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import {
  Zap,
  LayoutGrid,
  FileText,
  CheckCircle2,
  ArrowRight,
  Shield,
  Clock,
  Sparkles,
  ChevronRight,
  Brain,
  ScanLine,
  Layers,
  History,
} from "lucide-react";
import Header from "@/components/layout/header";
import { getUserProfile } from "@/lib/auth";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";

// =============================================================================
// Data
// =============================================================================

const STATS = [
  { value: "10s", label: "Average parse time" },
  { value: "12+", label: "Sections extracted" },
  { value: "10+", label: "Professional templates" },
  { value: "PDF & DOCX", label: "Supported formats" },
];

const MODES = [
  {
    id: "single",
    href: "/tools/resume-parser/single",
    icon: Zap,
    label: "Single Resume",
    tagline: "One resume, perfected",
    description:
      "Upload one resume, pick a template, and get a fully parsed and formatted output in seconds. Edit any field, change templates on the fly, then print or export as PDF.",
    cta: "Parse a Resume",
    accent: "#7c3aed",
    accentLight: "#ede9fe",
    features: [
      `Parse PDF or DOCX in under ${STATS[0].value}`,
      "Edit all fields before exporting",
      "Switch templates after parsing",
      "Print or export as PDF",
      "Save to history for later",
    ],
    best: "Job seekers reformatting their own resume",
  },
  {
    id: "bulk",
    href: "/tools/resume-parser/bulk",
    icon: LayoutGrid,
    label: "Bulk Parser",
    tagline: "Up to 5 resumes at once",
    description:
      "Upload multiple resumes and parse them sequentially with a single click. Review results in a grid, edit individual resumes, export selected ones as a ZIP of PDFs.",
    cta: "Parse in Bulk",
    accent: "#0ea5e9",
    accentLight: "#e0f2fe",
    features: [
      "Process up to 5 resumes per batch",
      "Live progress per file",
      "Retry failed files individually",
      "Edit any parsed resume in a full modal",
      "Export all or selected as ZIP",
    ],
    best: "Recruiters standardising candidate files",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: ScanLine,
    title: "Upload",
    body: "Drop any PDF or DOCX resume. Files are processed securely and never stored beyond the active session.",
  },
  {
    step: "02",
    icon: Brain,
    title: "Parse",
    body: "Our AI parser extracts every detail — contact info, experience, education, skills, projects, certifications, and more — into a structured format.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Format",
    body: "The structured data is rendered into your chosen professional template. Every section is editable before export.",
  },
  {
    step: "04",
    icon: FileText,
    title: "Export",
    body: "Print directly from the browser or export a pixel-perfect PDF. Save to your history to revisit and re-export anytime.",
  },
];

const CAPABILITIES = [
  "Full name, title, email, phone, location",
  "Social profiles — LinkedIn, GitHub, Portfolio",
  "Work experience with responsibilities & achievements",
  "Education, GPA, relevant coursework",
  "Skills with category and proficiency level",
  "Tools & technologies",
  "Projects with tech stack and highlights",
  "Certifications with issuer and credential ID",
  "Publications with authors, venue, DOI",
  "Volunteer experience",
  "Awards, achievements, languages, hobbies",
  "Parsing confidence score per resume",
];

// =============================================================================
// Components
// =============================================================================
function ModeCard({ mode, index }) {
  const router = useRouter();
  const Icon = mode.icon;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
    >
      {/* Accent strip */}
      <div className="h-1" style={{ backgroundColor: mode.accent }} />

      <div className="p-7 flex flex-col flex-1">
        {/* Icon + badge */}
        <div className="flex items-start justify-between mb-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: mode.accentLight }}
          >
            <Icon className="w-7 h-7" style={{ color: mode.accent }} />
          </div>
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: mode.accentLight, color: mode.accent }}
          >
            {mode.tagline}
          </span>
        </div>

        {/* Text */}
        <h2 className="text-2xl font-black text-gray-800  mb-2">
          {mode.label}
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          {mode.description}
        </p>

        {/* Features */}
        <ul className="space-y-2 mb-6 flex-1">
          {mode.features.map((f) => (
            <li
              key={f}
              className="flex items-start gap-2.5 text-sm text-gray-600"
            >
              <CheckCircle2
                className="w-4 h-4 mt-0.5 shrink-0"
                style={{ color: mode.accent }}
              />
              {f}
            </li>
          ))}
        </ul>

        {/* Best for */}
        <p className="text-xs text-gray-400 mb-5">
          <span className="font-semibold text-gray-500">Best for:</span>{" "}
          {mode.best}
        </p>

        {/* CTA */}
        <button
          onClick={() => router.push(mode.href)}
          className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 hover:gap-3 hover:opacity-90 active:scale-[0.98]"
          style={{ backgroundColor: mode.accent, color: "#fff" }}
        >
          {mode.cta}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </Motion.div>
  );
}

// =============================================================================
// Page
// =============================================================================
export default function ResumeParserPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#fafafa] pb-8">
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* PathTrack */}
          <AutoBreadcrumb />

          {/* Hero */}
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Resume Parsing
            </div>

            <div className="max-w-3xl">
              <h1 className="text-4xl sm:text-5xl font-black text-gray-800  tracking-tight leading-[1.05] mb-5">
                Turn any resume into a{" "}
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                  }}
                >
                  polished document
                </span>
              </h1>
              <p className="text-gray-500 text-lg leading-relaxed max-w-2xl">
                Upload a resume in any format. Our AI extracts every detail and
                reformats it into a professional, ATS-friendly template — in
                under {STATS[0].value}. Edit, save, and export with one click.
              </p>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-6 my-8">
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <span className="text-2xl font-black text-gray-800 ">
                    {s.value}
                  </span>
                  <span className="text-xs text-gray-400 font-medium mt-0.5">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </Motion.div>

          {/* Saved Resumes CTA */}
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mb-8"
          >
            <button
              onClick={() => router.push("/tools/resume-parser/history")}
              className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm p-6 hover:shadow-md hover:border-blue-200 transition-all duration-200 text-left group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <History className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-black text-gray-800 text-lg mb-1">
                      Your Saved Resumes
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
                      Access and manage all your previously parsed and formatted
                      resumes. Edit, export, or re-download them anytime.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-blue-600 group-hover:text-blue-700 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
              </div>
            </button>
          </Motion.div>

          {/* Mode cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            {MODES.map((mode, i) => (
              <ModeCard key={mode.id} mode={mode} index={i} />
            ))}
          </div>

          {/* How it works */}
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-16"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-black text-gray-800  mb-2">
                How it works
              </h2>
              <p className="text-gray-500 text-sm">
                Four steps from raw file to formatted PDF.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HOW_IT_WORKS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <Motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + i * 0.08, duration: 0.4 }}
                    className="relative bg-white rounded-2xl border border-gray-100 p-6 shadow-sm"
                  >
                    {/* Step connector line */}
                    {i < HOW_IT_WORKS.length - 1 && (
                      <div className="hidden lg:block absolute top-8 -right-2 w-4 h-px bg-gray-200 z-10" />
                    )}
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs font-black text-gray-300 tracking-widest">
                        {step.step}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                        <Icon className="w-4.5 h-4.5 text-gray-600" />
                      </div>
                    </div>
                    <h3 className="font-bold text-gray-800  mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {step.body}
                    </p>
                  </Motion.div>
                );
              })}
            </div>
          </Motion.div>

          {/* What gets extracted */}
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mb-16"
          >
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-violet-600" />
                </div>
                <div>
                  <h2 className="font-black text-gray-800  text-lg">
                    What gets extracted
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Every field the parser identifies and structures
                    automatically
                  </p>
                </div>
              </div>
              <div className="p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                  {CAPABILITIES.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-center gap-2.5 text-sm text-gray-600"
                    >
                      <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0" />
                      {cap}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Motion.div>

          {/* Trust / notes */}
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16"
          >
            {[
              {
                icon: Shield,
                title: "Files never stored",
                body: "Uploaded files are forwarded to the parser and deleted immediately after. Only the structured output is retained if you choose to save.",
              },
              {
                icon: Clock,
                title: "No account required to parse",
                body: "Use the parser and export your PDF without signing in. Create a free account to save resumes to your history.",
              },
              {
                icon: CheckCircle2,
                title: "ATS-friendly templates",
                body: "All templates are designed to pass Applicant Tracking Systems — clean structure, standard fonts, no tables or text boxes.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex gap-4"
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800  text-sm mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </Motion.div>

          {/* Bottom CTA */}
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="rounded-2xl overflow-hidden mb-4"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #0ea5e9 100%)",
            }}
          >
            <div className="px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-white text-center sm:text-left">
                <h2 className="text-2xl font-black mb-2">
                  Ready to get started?
                </h2>
                <p className="text-white/70 text-sm">
                  Pick a mode and have your first resume parsed in under a
                  minute.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <button
                  onClick={() => router.push("/tools/resume-parser/single")}
                  className="px-6 py-3 bg-white text-violet-700 rounded-xl text-sm font-bold hover:bg-violet-50 transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" /> Single Resume
                </button>
                <button
                  onClick={() => router.push("/tools/resume-parser/bulk")}
                  className="px-6 py-3 bg-white/10 border border-white/30 text-white rounded-xl text-sm font-bold hover:bg-white/20 transition-all flex items-center gap-2"
                >
                  <LayoutGrid className="w-4 h-4" /> Bulk Parser
                </button>
              </div>
            </div>
          </Motion.div>
        </div>
      </div>
    </div>
  );
}
