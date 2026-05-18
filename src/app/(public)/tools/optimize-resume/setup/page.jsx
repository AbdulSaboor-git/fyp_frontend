"use client";

// =============================================================================
// setup/page.jsx  — Page 1: Upload Resume + Paste JD
//
// User selects optimization mode, uploads/parses resume, pastes JD.
// On successful parse → saves to store → navigates to /review.
// All state is persisted in localStorage via useOptimizeStore so an accidental
// refresh doesn't wipe the uploaded resume or JD text.
// =============================================================================

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  SlidersHorizontal,
  Sparkles,
  ChevronRight,
  History,
} from "lucide-react";

import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";

import { useOptimizeStore } from "../_hooks/useOptimizeStore";
import { ModeSelector, JobDescriptionInput } from "../_components/ui-bits";
import { MODE } from "../_components/constants";
import { toast } from "react-toastify";

export default function SetupPage() {
  const router = useRouter();
  const { usesLeft, GUEST_LIMIT, gateBlocked, closeGate } =
    useToolGate("optimize-resume");

  const {
    mode,
    setMode,
    jdText,
    setJdText,
    setParsedResume,
    setParseConfidence,
  } = useOptimizeStore();

  // When resume is successfully parsed → validate JD if required → persist + go to review
  const handleResumeImport = useCallback(
    (resumeData, confidence) => {
      if (mode === MODE.JOB_SPECIFIC) {
        if (jdText.trim() === "") {
          toast.error(
            "Please add a job description or select General Optimization.",
            { toastId: "jd-required" },
          );
          return;
        } else if (jdText.trim().length < 50) {
          toast.error(
            "Job description is too short — paste at least 50 characters before continuing.",
            { toastId: "jd-required" },
          );
          return;
        }
      }
      setParsedResume(resumeData);
      setParseConfidence(confidence ?? null);
      router.push("/tools/optimize-resume/review");
    },
    [mode, jdText, setParsedResume, setParseConfidence, router],
  );

  const canShowJD = mode === MODE.JOB_SPECIFIC;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Optimizer" onClose={closeGate} />
        )}
      </AnimatePresence>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-b border-gray-100 bg-white">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
          }}
        />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[280px] rounded-full opacity-[0.15] blur-3xl"
          style={{
            background: "radial-gradient(ellipse, #6366f1 0%, transparent 65%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <AutoBreadcrumb />
            <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
          </div>
          <Motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-5"
          >
            <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              <SlidersHorizontal className="w-3 h-3" /> AI-Powered · LangGraph ·
              ATS Before/After
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
              Resume Optimizer
            </h1>
            <p className="text-gray-500 text-sm sm:text-base max-w-2xl">
              Upload your resume, review and edit it, then get a tailored
              optimisation with before/after ATS scoring, side-by-side diff, and
              full edit controls — all in one place.
            </p>
          </Motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Step progress indicator */}
        <StepIndicator current={1} />

        {/* Saved Resumes CTA */}
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <button
            onClick={() => router.push("/tools/optimize-resume/history")}
            className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm p-5 hover:shadow-md hover:border-blue-200 transition-all duration-200 text-left group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <History className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 mb-0.5">
                    Your Saved Resumes
                  </h3>
                  <p className="text-sm text-gray-500">
                    Access and manage all your previously optimized resumes.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </div>
          </button>
        </Motion.div>

        {/* Mode selector */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ModeSelector mode={mode} onChange={setMode} />
        </Motion.div>

        {/* Upload + JD grid */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Upload */}
          <div className="space-y-3">
            <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">
                1
              </span>
              Upload &amp; Parse Resume
            </h2>

            {/* Intercept overlay — blocks clicks before parsing starts when JD is missing */}
            <div className="relative">
              {mode === MODE.JOB_SPECIFIC && jdText.trim().length < 50 && (
                <div
                  className="absolute inset-0 z-10 rounded-2xl cursor-not-allowed"
                  onClick={() =>
                    toast.error(
                      jdText.trim().length === 0
                        ? "Please add a job description or select General Optimization."
                        : "Job description is too short — paste at least 50 characters before continuing.",
                      { toastId: "jd-required" },
                    )
                  }
                />
              )}
              <ImportAndParseResume
                handleResumeImport={handleResumeImport}
                title="Resume Optimizer"
                subtitle="Upload a resume to begin optimisation"
              />
            </div>
          </div>

          {/* JD */}
          <div className="space-y-3">
            <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">
                2
              </span>
              {canShowJD ? "Paste Job Description" : "No JD Required"}
            </h2>
            {canShowJD ? (
              <JobDescriptionInput value={jdText} onChange={setJdText} />
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-7 h-7 text-violet-600" />
                </div>
                <p className="font-bold text-gray-900 mb-2">No JD Required</p>
                <p className="text-sm text-gray-400 leading-relaxed">
                  General mode applies universal best-practices — action verbs,
                  quantified bullets, tight formatting — regardless of role.
                </p>
              </div>
            )}
          </div>
        </Motion.div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step indicator — shared visual for all pages
// ---------------------------------------------------------------------------
export function StepIndicator({ current }) {
  const steps = [
    { n: 1, label: "Setup" },
    { n: 2, label: "Review" },
    { n: 3, label: "Processing" },
    { n: 4, label: "Results" },
  ];

  return (
    <div className="flex items-center gap-0 mb-2">
      {steps.map((step, i) => (
        <div key={step.n} className="flex items-center">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              step.n === current
                ? "bg-indigo-600 text-white shadow-sm"
                : step.n < current
                  ? "bg-indigo-100 text-indigo-600"
                  : "bg-gray-100 text-gray-400"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black ${
                step.n === current
                  ? "bg-white text-indigo-600"
                  : step.n < current
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-300 text-white"
              }`}
            >
              {step.n < current ? "✓" : step.n}
            </span>
            {step.label}
          </div>
          {i < steps.length - 1 && (
            <div
              className={`w-6 h-0.5 mx-0.5 ${
                step.n < current ? "bg-indigo-300" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
