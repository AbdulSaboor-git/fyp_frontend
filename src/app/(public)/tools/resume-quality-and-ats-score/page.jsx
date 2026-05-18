"use client";

// =============================================================================
// /tools/resume-quality-and-ats-score/page.jsx — ATS Score Checker
//
// FIX: Accepts a pre-parsed resume from the Resume Optimizer via a
// sessionStorage handoff key ("ats_handoff"). When the optimizer sends the
// user here with the optimized resume JSON already written to sessionStorage,
// this page loads it directly and auto-scores — no PDF re-upload, no
// re-parsing. This guarantees the score shown here is 100% identical to
// the "After" score in the optimizer.
//
// Flow (normal):
//   STEP 1 — Upload + parse resume (via ImportAndParseResume)
//   STEP 2 — Optionally paste JD (via /api/jd/parse)
//   STEP 3 — Score via /api/ats/score
//   STEP 4 — Full results dashboard
//
// Flow (from optimizer):
//   On mount → read sessionStorage "ats_handoff" → auto-score immediately
// =============================================================================

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  ArrowRight,
  Info,
  FileText,
  Briefcase,
  Shield,
  Zap,
  TrendingUp,
  Award,
  Star,
  Wand2,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import JDInputPanel from "@/components/ui/parseJD";

// =============================================================================
// Handoff key — must match the key written by the results page
// =============================================================================
const HANDOFF_KEY = "ats_handoff";

// =============================================================================
// Constants
// =============================================================================
const PAGE_STATE = {
  INPUT: "input",
  PARSING_JD: "parsing_jd",
  SCORING: "scoring",
  RESULTS: "results",
  ERROR: "error",
};

const SEVERITY_CONFIG = {
  critical: {
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: XCircle,
    label: "Critical",
  },
  warning: {
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: AlertTriangle,
    label: "Warning",
  },
  info: {
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: Info,
    label: "Info",
  },
};

const GRADE_CONFIG = {
  "A+": {
    color: "#10b981",
    bg: "#d1fae5",
    ring: "#6ee7b7",
    text: "Excellent — top ATS compatibility",
  },
  A: {
    color: "#10b981",
    bg: "#d1fae5",
    ring: "#6ee7b7",
    text: "Very Good — minor improvements possible",
  },
  B: {
    color: "#7c3aed",
    bg: "#ede9fe",
    ring: "#c4b5fd",
    text: "Good — some areas need attention",
  },
  C: {
    color: "#f59e0b",
    bg: "#fef3c7",
    ring: "#fcd34d",
    text: "Needs Work — several issues found",
  },
  D: {
    color: "#ef4444",
    bg: "#fee2e2",
    ring: "#fca5a5",
    text: "Poor — significant changes required",
  },
  F: {
    color: "#dc2626",
    bg: "#fee2e2",
    ring: "#fca5a5",
    text: "Critical Issues — major overhaul needed",
  },
};

const DIMENSION_ICONS = {
  contact: FileText,
  sections: BarChart3,
  format: Shield,
  content: Star,
  parse_rate: Zap,
  experience: Briefcase,
  keywords: Target,
};

// =============================================================================
// Sub-components
// =============================================================================

function GradeRing({ score, grade, size = 160 }) {
  const cfg = GRADE_CONFIG[grade] ?? GRADE_CONFIG["C"];
  const r = 58;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 136 136"
        className="-rotate-90"
      >
        <circle
          cx="68"
          cy="68"
          r={r}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="12"
        />
        <Motion.circle
          cx="68"
          cy="68"
          r={r}
          fill="none"
          stroke={cfg.color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-4xl font-black leading-none"
          style={{ color: cfg.color }}
        >
          {score}
        </span>
        <span className="text-sm font-black mt-1" style={{ color: cfg.color }}>
          {grade}
        </span>
        <span className="text-xs text-gray-400 font-medium mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

function DimensionCard({ dimension, index }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = DIMENSION_ICONS[dimension.key] ?? BarChart3;
  const failedChecks = dimension.checks.filter((c) => !c.passed);
  const passedChecks = dimension.checks.filter((c) => c.passed);
  const weightPct = Math.round(dimension.weight * 100);

  const scoreColor =
    dimension.score >= 80
      ? "#10b981"
      : dimension.score >= 60
        ? "#7c3aed"
        : dimension.score >= 40
          ? "#f59e0b"
          : "#ef4444";

  return (
    <Motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50/50 transition-colors text-left"
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: scoreColor + "20" }}
        >
          <Icon className="w-5 h-5" style={{ color: scoreColor }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <span className="font-bold text-gray-900 text-sm">
              {dimension.name}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-400 font-medium">
                {weightPct}% weight
              </span>
              <span
                className="font-black text-base"
                style={{ color: scoreColor }}
              >
                {dimension.score}
              </span>
            </div>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <Motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: scoreColor }}
              initial={{ width: 0 }}
              animate={{ width: `${dimension.score}%` }}
              transition={{
                duration: 0.9,
                ease: "easeOut",
                delay: index * 0.06 + 0.3,
              }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1.5">{dimension.summary}</p>
        </div>

        <div className="shrink-0 text-gray-400">
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-2 border-t border-gray-100 pt-4">
              {failedChecks.map((check, i) => {
                const sev =
                  SEVERITY_CONFIG[check.severity] ?? SEVERITY_CONFIG.info;
                const SevIcon = sev.icon;
                return (
                  <div
                    key={i}
                    className={`rounded-xl p-3 ${sev.bg} border ${sev.border}`}
                  >
                    <div className="flex items-start gap-2.5">
                      <SevIcon
                        className={`w-4 h-4 mt-0.5 shrink-0 ${sev.color}`}
                      />
                      <div className="flex-1">
                        <p className={`text-xs font-bold ${sev.color}`}>
                          {check.label}
                        </p>
                        {check.suggestion && (
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            {check.suggestion}
                          </p>
                        )}
                        {check.detail && (
                          <p className="text-xs text-gray-400 mt-0.5 italic">
                            {check.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {passedChecks.map((check, i) => (
                <div key={i} className="flex items-center gap-2.5 py-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs text-gray-600">{check.label}</span>
                  {check.detail && (
                    <span className="text-xs text-gray-400 ml-auto">
                      {check.detail}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </Motion.div>
  );
}

function SuggestionCard({ suggestion, index, severity }) {
  const sev = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info;
  const SevIcon = sev.icon;
  return (
    <Motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`flex items-start gap-3 p-3.5 rounded-xl border ${sev.bg} ${sev.border}`}
    >
      <SevIcon className={`w-4 h-4 mt-0.5 shrink-0 ${sev.color}`} />
      <p className="text-sm text-gray-700 leading-relaxed">{suggestion}</p>
    </Motion.div>
  );
}

// =============================================================================
// Main Page
// =============================================================================
export default function ATSScorePage() {
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } =
    useToolGate("resume-quality-and-ats-score");
  const router = useRouter();

  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);
  const [resumeData, setResumeData] = useState(null);
  const [jdText, setJdText] = useState("");
  const [parsedJD, setParsedJD] = useState(null);
  const [scoreResult, setScoreResult] = useState(null);
  const [error, setError] = useState("");
  const [jdExpanded, setJdExpanded] = useState(false);
  // Whether this session was pre-loaded from the optimizer (shows a banner)
  const [fromOptimizer, setFromOptimizer] = useState(false);

  // ---------------------------------------------------------------------------
  // On mount: check for optimizer handoff in sessionStorage
  // If found, load the resume + parsedJD and auto-score immediately.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(HANDOFF_KEY);
      if (!raw) return;
      // Always consume the handoff so refreshing doesn't re-trigger
      sessionStorage.removeItem(HANDOFF_KEY);

      const handoff = JSON.parse(raw);
      if (!handoff?.resumeData) return;

      setResumeData(handoff.resumeData);
      if (handoff.parsedJD) setParsedJD(handoff.parsedJD);
      setFromOptimizer(true);

      // Auto-score with the pre-loaded data (skip gate for handoff — the
      // optimizer already checked the gate before calling this page)
      autoScore(handoff.resumeData, handoff.parsedJD ?? null);
    } catch {
      /* sessionStorage unavailable or malformed JSON — fall through to normal flow */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // Auto-score (used by handoff path — no gate check, data already validated)
  // ---------------------------------------------------------------------------
  async function autoScore(resume, jd) {
    setPageState(PAGE_STATE.SCORING);
    setError("");
    try {
      const res = await apiFetch("/ats/score", {
        method: "POST",
        body: JSON.stringify({ resumeData: resume, parsedJD: jd || null }),
      });
      const data = await res.json();
      if (!data.success || !data.result)
        throw new Error(data.message || "Scoring failed.");
      setScoreResult(data.result);
      setPageState(PAGE_STATE.RESULTS);
    } catch (err) {
      setError(err.message);
      setPageState(PAGE_STATE.ERROR);
    }
  }

  // ---------------------------------------------------------------------------
  // Normal handlers
  // ---------------------------------------------------------------------------
  const handleResumeImport = useCallback((parsed) => {
    setResumeData(parsed);
    setFromOptimizer(false);
  }, []);

  const handleParseJD = async () => {
    if (!jdText.trim() || jdText.trim().length < 50) return;
    setPageState(PAGE_STATE.PARSING_JD);
    setError("");
    try {
      const res = await apiFetch("/jd/parse", {
        method: "POST",
        body: JSON.stringify({ text: jdText }),
      });
      const data = await res.json();
      if (!data.success || !data.parsedJD)
        throw new Error(data.message || "JD parsing failed.");
      setParsedJD(data.parsedJD);
      setPageState(PAGE_STATE.INPUT);
    } catch (err) {
      setError(err.message);
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const handleScore = async () => {
    if (!resumeData) return;
    if (!checkGate()) return;
    setPageState(PAGE_STATE.SCORING);
    setError("");
    try {
      const res = await apiFetch("/ats/score", {
        method: "POST",
        body: JSON.stringify({ resumeData, parsedJD: parsedJD || null }),
      });
      const data = await res.json();
      if (!data.success || !data.result)
        throw new Error(data.message || "Scoring failed.");
      setScoreResult(data.result);
      setPageState(PAGE_STATE.RESULTS);
    } catch (err) {
      setError(err.message);
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const handleReset = () => {
    setResumeData(null);
    setParsedJD(null);
    setJdText("");
    setScoreResult(null);
    setError("");
    setFromOptimizer(false);
    setPageState(PAGE_STATE.INPUT);
  };

  // ---------------------------------------------------------------------------
  // Derived
  // ---------------------------------------------------------------------------
  const isLoading =
    pageState === PAGE_STATE.SCORING || pageState === PAGE_STATE.PARSING_JD;
  const gradeConfig = scoreResult
    ? (GRADE_CONFIG[scoreResult.grade] ?? GRADE_CONFIG["C"])
    : null;

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div>
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal
            toolName="Resume Quality & ATS Score"
            onClose={closeGate}
          />
        )}
      </AnimatePresence>
      <div className="min-h-screen bg-[#fafafa] pb-16">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <AutoBreadcrumb />
            <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
          </div>

          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
                <BarChart3 className="w-3.5 h-3.5" />
                7-Dimension ATS Analysis
              </div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                ATS Score Checker
              </h1>
              <p className="text-gray-500 text-sm mt-1.5 max-w-xl">
                Get a detailed, explainable ATS compatibility score across 7
                dimensions. Every issue is flagged with a specific, actionable
                fix.
              </p>
            </div>
            {pageState === PAGE_STATE.RESULTS && (
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all shrink-0"
              >
                <RefreshCw className="w-4 h-4" /> Check Another
              </button>
            )}
          </div>

          {/* Optimizer handoff banner */}
          <AnimatePresence>
            {fromOptimizer && pageState === PAGE_STATE.RESULTS && (
              <Motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 bg-violet-50 border border-violet-200 text-violet-800 rounded-xl px-4 py-3 text-sm"
              >
                <Wand2 className="w-4 h-4 shrink-0 text-violet-600" />
                <span>
                  <span className="font-bold">Scoring your optimized resume</span>{" "}
                  — loaded directly from the Resume Optimizer. No re-parsing,
                  so this score exactly matches your optimizer results.
                </span>
              </Motion.div>
            )}
          </AnimatePresence>

          {/* Error banner */}
          <AnimatePresence>
            {pageState === PAGE_STATE.ERROR && error && (
              <Motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                {error}
                <button
                  onClick={() => setPageState(PAGE_STATE.INPUT)}
                  className="ml-auto text-xs font-semibold underline"
                >
                  Dismiss
                </button>
              </Motion.div>
            )}
          </AnimatePresence>

          {/* ── INPUT STATE ──────────────────────────────────────────────────── */}
          {(pageState === PAGE_STATE.INPUT ||
            pageState === PAGE_STATE.PARSING_JD ||
            pageState === PAGE_STATE.ERROR) && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Step 1 — Resume */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <span className="w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center text-xs">
                      1
                    </span>
                    Upload Your Resume
                  </div>
                  {resumeData ? (
                    <Motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-5 flex items-center gap-4"
                    >
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {resumeData.contact?.name || "Resume loaded"}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {resumeData.contact?.title || ""}
                          {resumeData.experience?.length
                            ? ` · ${resumeData.experience.length} roles`
                            : ""}
                          {resumeData.skills?.length
                            ? ` · ${resumeData.skills.length} skills`
                            : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => setResumeData(null)}
                        className="text-xs text-gray-400 hover:text-red-500 font-semibold transition-colors"
                      >
                        Change
                      </button>
                    </Motion.div>
                  ) : (
                    <ImportAndParseResume
                      handleResumeImport={handleResumeImport}
                      title={"Resume Quality & ATS Score"}
                      subtitle={
                        "Upload a resume to start analysing its ATS compatibility"
                      }
                    />
                  )}
                </div>

                {/* Step 2 — JD (optional) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      <span className="w-5 h-5 rounded-full bg-gray-300 text-white flex items-center justify-center text-xs">
                        2
                      </span>
                      Job Description
                      <span className="text-gray-300 font-normal normal-case tracking-normal">
                        — optional
                      </span>
                    </div>
                    <button
                      onClick={() => setJdExpanded((e) => !e)}
                      className="text-xs text-violet-600 font-semibold hover:underline"
                    >
                      {jdExpanded
                        ? "Hide"
                        : parsedJD
                          ? "Edit JD"
                          : "Add JD for targeted score →"}
                    </button>
                  </div>

                  <AnimatePresence>
                    {(jdExpanded || parsedJD) && (
                      <Motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                          {parsedJD && !jdExpanded ? (
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                              <div>
                                <p className="text-sm font-bold text-gray-900">
                                  {parsedJD.title}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {parsedJD.required_skills?.length} required
                                  skills extracted
                                </p>
                              </div>
                              <button
                                onClick={() => setJdExpanded(true)}
                                className="ml-auto text-xs text-violet-600 font-semibold hover:underline"
                              >
                                Edit
                              </button>
                            </div>
                          ) : (
                            <JDInputPanel
                              jdText={jdText}
                              setJdText={setJdText}
                              parsedJD={parsedJD}
                              onParse={handleParseJD}
                              parsing={pageState === PAGE_STATE.PARSING_JD}
                            />
                          )}
                        </div>
                      </Motion.div>
                    )}
                  </AnimatePresence>

                  {!parsedJD && !jdExpanded && (
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Without a JD you get a general ATS score across 6
                      dimensions. Add a JD to unlock keyword match scoring.
                    </p>
                  )}
                </div>
              </div>

              {/* Score button */}
              <Motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  onClick={handleScore}
                  disabled={!resumeData || isLoading}
                  className="px-8 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  style={{
                    background: resumeData
                      ? "linear-gradient(135deg, #7c3aed, #0ea5e9)"
                      : "#d1d5db",
                  }}
                >
                  <BarChart3 className="w-4 h-4" />
                  {isLoading
                    ? "Analysing…"
                    : parsedJD
                      ? "Score Against JD"
                      : "Get ATS Score"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Motion.div>
            </div>
          )}

          {/* ── LOADING ───────────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.SCORING && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-5"
            >
              <div className="w-16 h-16 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900">
                  {fromOptimizer
                    ? "Scoring your optimized resume…"
                    : "Running 7-dimension ATS analysis…"}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Scoring format, content quality, parse rate, and more
                </p>
              </div>
            </Motion.div>
          )}

          {/* ── RESULTS ───────────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.RESULTS && scoreResult && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Hero row */}
              <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
                {/* Grade card */}
                <Motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 flex flex-col items-center gap-4 min-w-[220px]"
                >
                  <GradeRing
                    score={scoreResult.overall_score}
                    grade={scoreResult.grade}
                  />
                  <div className="text-center">
                    <p
                      className="font-black text-base"
                      style={{ color: gradeConfig.color }}
                    >
                      {scoreResult.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 max-w-[160px] leading-relaxed">
                      {gradeConfig.text}
                    </p>
                  </div>
                  {scoreResult.has_jd &&
                    scoreResult.keyword_coverage !== null && (
                      <div className="w-full bg-gray-50 rounded-xl px-3 py-2.5 text-center border border-gray-100">
                        <p className="text-xs text-gray-400">
                          Keyword coverage
                        </p>
                        <p className="text-lg font-black text-gray-800 mt-0.5">
                          {scoreResult.keyword_coverage}%
                        </p>
                      </div>
                    )}
                  {!scoreResult.has_jd && (
                    <button
                      onClick={() => {
                        setJdExpanded(true);
                        setPageState(PAGE_STATE.INPUT);
                      }}
                      className="w-full text-xs text-violet-600 font-semibold text-center hover:underline"
                    >
                      + Add JD for keyword score
                    </button>
                  )}
                </Motion.div>

                {/* Right — critical issues + suggestions */}
                <div className="space-y-4">
                  {scoreResult.critical_issues.length > 0 && (
                    <Motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-50 border border-red-200 rounded-2xl p-5"
                    >
                      <div className="flex items-center gap-2.5 mb-3">
                        <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        <h3 className="font-bold text-red-800 text-sm">
                          {scoreResult.critical_issues.length} Critical Issue
                          {scoreResult.critical_issues.length > 1 ? "s" : ""} —
                          Fix These First
                        </h3>
                      </div>
                      <ul className="space-y-1.5">
                        {scoreResult.critical_issues.map((issue, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-red-700"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                            {issue}
                          </li>
                        ))}
                      </ul>
                    </Motion.div>
                  )}

                  {scoreResult.top_suggestions.length > 0 && (
                    <Motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                    >
                      <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-amber-600" />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">
                          Top Improvement Actions
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {scoreResult.top_suggestions.map((suggestion, i) => {
                          const sev =
                            i < 2 ? "critical" : i < 4 ? "warning" : "info";
                          return (
                            <SuggestionCard
                              key={i}
                              suggestion={suggestion}
                              index={i}
                              severity={sev}
                            />
                          );
                        })}
                      </div>
                    </Motion.div>
                  )}
                </div>
              </div>

              {/* Dimension breakdown */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="font-black text-gray-900 text-lg">
                    Dimension Breakdown
                  </h2>
                  <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                    Click any row to see individual checks
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {scoreResult.dimensions
                    .filter((d) => d.weight > 0 || d.key === "keywords")
                    .map((dimension, i) => (
                      <DimensionCard
                        key={dimension.key}
                        dimension={dimension}
                        index={i}
                      />
                    ))}
                </div>
              </div>

              {/* Scoring methodology note */}
              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">
                    How this score is calculated
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Your score is a weighted average across 7 dimensions:
                    Contact (10%), Sections (15%), Format (15%), Content Quality
                    (20%), ATS Parse Rate (15%), Experience Depth (10%), and
                    Keyword Match (15% — only when a JD is provided, otherwise
                    redistributed). Every check is rule-based and auditable — no
                    black box scoring.
                    {scoreResult.has_jd
                      ? " Keyword matching uses sentence-level semantic similarity (not exact keywords)."
                      : " Add a job description to unlock keyword match scoring."}
                  </p>
                </div>
              </Motion.div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push("/tools/resume-parser/single")}
                  className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                  }}
                >
                  <Award className="w-4 h-4" /> Improve & Reformat Resume
                </button>
                {!scoreResult.has_jd && (
                  <button
                    onClick={() => {
                      setJdExpanded(true);
                      setPageState(PAGE_STATE.INPUT);
                    }}
                    className="flex-1 py-3 rounded-xl border-2 border-violet-300 text-violet-700 text-sm font-bold hover:bg-violet-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Target className="w-4 h-4" /> Add JD for Keyword Score
                  </button>
                )}
                {scoreResult.has_jd && (
                  <button
                    onClick={() => router.push("/tools/skill-gap-analyzer")}
                    className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                  >
                    <BarChart3 className="w-4 h-4" /> Full Skill Gap Analysis
                  </button>
                )}
              </div>
            </Motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
