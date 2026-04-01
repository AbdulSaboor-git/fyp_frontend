"use client";

// =============================================================================
// /tools/skill-gap/page.jsx — Skill Gap Analyzer
// 📁 src/app/(protected)/tools/skill-gap/page.jsx
//
// Flow:
//   STEP 1 — Import resume (via ImportAndParseResume) + paste JD
//   STEP 2 — Parse JD via /api/jd/parse
//   STEP 3 — Match via /api/jd/match → semantic scores
//   STEP 4 — Results dashboard
// =============================================================================

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Target,
  TrendingUp,
  Lightbulb,
  RefreshCw,
  FileText,
  Briefcase,
  Star,
  Minus,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import { apiFetch } from "@/lib/api";

// =============================================================================
// Constants
// =============================================================================
const PAGE_STATE = {
  INPUT: "input",
  PARSING_JD: "parsing_jd",
  MATCHING: "matching",
  RESULTS: "results",
  ERROR: "error",
};

const SCORE_CONFIG = [
  {
    min: 80,
    label: "Excellent Match",
    color: "#10b981",
    bg: "#d1fae5",
    ring: "#6ee7b7",
  },
  {
    min: 60,
    label: "Good Match",
    color: "#7c3aed",
    bg: "#ede9fe",
    ring: "#c4b5fd",
  },
  {
    min: 40,
    label: "Moderate Match",
    color: "#f59e0b",
    bg: "#fef3c7",
    ring: "#fcd34d",
  },
  {
    min: 0,
    label: "Low Match",
    color: "#ef4444",
    bg: "#fee2e2",
    ring: "#fca5a5",
  },
];

function getScoreConfig(score) {
  return (
    SCORE_CONFIG.find((c) => score >= c.min) ??
    SCORE_CONFIG[SCORE_CONFIG.length - 1]
  );
}

// =============================================================================
// Sub-components
// =============================================================================

// Animated score ring
function ScoreRing({ score, size = 140 }) {
  const cfg = getScoreConfig(score);
  const r = 52;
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
        viewBox="0 0 120 120"
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="10"
        />
        {/* Fill */}
        <Motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={cfg.color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black" style={{ color: cfg.color }}>
          {score}
        </span>
        <span className="text-xs text-gray-400 font-semibold">/ 100</span>
      </div>
    </div>
  );
}

// Skill pill
function SkillPill({ skill, status }) {
  const styles = {
    matched: "bg-emerald-50 text-emerald-700 border-emerald-200",
    partial: "bg-amber-50  text-amber-700  border-amber-200",
    missing: "bg-red-50    text-red-700    border-red-200",
  };
  const icons = {
    matched: <CheckCircle2 className="w-3 h-3 shrink-0" />,
    partial: <Minus className="w-3 h-3 shrink-0" />,
    missing: <XCircle className="w-3 h-3 shrink-0" />,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {icons[status]}
      {skill.jd_skill}
      {skill.score > 0 && (
        <span className="opacity-60">{Math.round(skill.score * 100)}%</span>
      )}
    </span>
  );
}

// Stat card
function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: color + "20" }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-black text-gray-900">{value}</div>
        <div className="text-xs font-semibold text-gray-500">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </Motion.div>
  );
}

// Coverage bar
function CoverageBar({ matched, partial, missing }) {
  const total = matched + partial + missing || 1;
  const matchedPct = (matched / total) * 100;
  const partialPct = (partial / total) * 100;

  return (
    <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden flex">
      <Motion.div
        className="h-full bg-emerald-500"
        initial={{ width: 0 }}
        animate={{ width: `${matchedPct}%` }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
      />
      <Motion.div
        className="h-full bg-amber-400"
        initial={{ width: 0 }}
        animate={{ width: `${partialPct}%` }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.6 }}
      />
    </div>
  );
}

// Section block for skills list
function SkillSection({ title, skills, status, emptyText }) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
        {title}
      </h4>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <SkillPill key={s.jd_skill} skill={s} status={status} />
        ))}
      </div>
    </div>
  );
}

// JD Input panel
function JDInputPanel({ jdText, setJdText, parsedJD, onParse, parsing }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Job Description</h3>
            <p className="text-xs text-gray-400">Paste the full JD text</p>
          </div>
        </div>
        {parsedJD && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Parsed
          </span>
        )}
      </div>

      <div className="p-6 space-y-4">
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here — include responsibilities, requirements, and preferred skills for best results..."
          rows={8}
          className="w-full px-4 py-3 text-sm text-gray-700 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 outline-none resize-none transition-all placeholder:text-gray-400"
        />

        {parsedJD && (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {[
              { label: "Role", value: parsedJD.title?.slice(0, 24) || "—" },
              {
                label: "Required Skills",
                value: parsedJD.required_skills?.length || 0,
              },
              {
                label: "Preferred Skills",
                value: parsedJD.preferred_skills?.length || 0,
              },
              {
                label: "Experience",
                value: parsedJD.experience_years
                  ? `${parsedJD.experience_years}+ yrs`
                  : "—",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-100"
              >
                <div className="text-xs text-gray-400 mb-0.5">{item.label}</div>
                <div className="text-sm font-bold text-gray-800 truncate">
                  {item.value}
                </div>
              </div>
            ))}
          </Motion.div>
        )}

        <button
          onClick={onParse}
          disabled={parsing || jdText.trim().length < 50}
          className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {parsing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Parsing JD…
            </>
          ) : parsedJD ? (
            <>
              <RefreshCw className="w-4 h-4" /> Re-parse JD
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Parse Job Description
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// Main Page
// =============================================================================
export default function SkillGapAnalyzerPage() {
  const router = useRouter();

  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);
  const [resumeData, setResumeData] = useState(null);
  const [jdText, setJdText] = useState("");
  const [parsedJD, setParsedJD] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [error, setError] = useState("");

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleResumeImport = useCallback((parsed) => {
    setResumeData(parsed);
  }, []);

  const handleParseJD = async () => {
    if (jdText.trim().length < 50) return;
    setPageState(PAGE_STATE.PARSING_JD);
    setError("");
    try {
      const res = await apiFetch("/jd/parse", {
        method: "POST",
        body: JSON.stringify({ text: jdText }),
      });
      const data = await res.json();
      if (!data.success || !data.parsedJD) {
        throw new Error(data.message || "JD parsing failed.");
      }
      setParsedJD(data.parsedJD);
      setPageState(PAGE_STATE.INPUT);
    } catch (err) {
      setError(err.message || "Failed to parse JD.");
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const handleMatch = async () => {
    if (!resumeData || !parsedJD) return;
    setPageState(PAGE_STATE.MATCHING);
    setError("");
    try {
      const res = await apiFetch("/jd/match", {
        method: "POST",
        body: JSON.stringify({ resumeData, parsedJD }),
      });
      const data = await res.json();
      if (!data.success || !data.result) {
        throw new Error(data.message || "Matching failed.");
      }
      setMatchResult(data.result);
      setPageState(PAGE_STATE.RESULTS);
    } catch (err) {
      setError(err.message || "Matching failed.");
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const handleReset = () => {
    setResumeData(null);
    setParsedJD(null);
    setMatchResult(null);
    setJdText("");
    setError("");
    setPageState(PAGE_STATE.INPUT);
  };

  // ---------------------------------------------------------------------------
  // Derived
  // ---------------------------------------------------------------------------
  const canMatch = resumeData && parsedJD;
  const isLoading =
    pageState === PAGE_STATE.PARSING_JD || pageState === PAGE_STATE.MATCHING;
  const scoreConfig = matchResult
    ? getScoreConfig(matchResult.overall_score)
    : null;

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#fafafa] pb-12">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              <BarChart3 className="w-3.5 h-3.5" />
              Semantic AI Matching
            </div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              Skill Gap Analyzer
            </h1>
            <p className="text-gray-500 text-sm mt-1.5 max-w-xl">
              Upload your resume and paste a job description. Our AI
              semantically matches your skills — not just keywords — and shows
              exactly where you stand and what to improve.
            </p>
          </div>
          {pageState === PAGE_STATE.RESULTS && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all shrink-0"
            >
              <RefreshCw className="w-4 h-4" /> Start Over
            </button>
          )}
        </div>

        {/* Error banner */}
        <AnimatePresence>
          {pageState === PAGE_STATE.ERROR && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
              <button
                onClick={() => setPageState(PAGE_STATE.INPUT)}
                className="ml-auto text-xs font-semibold underline hover:no-underline"
              >
                Dismiss
              </button>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* ── INPUT STATE ────────────────────────────────────────────────── */}
        {(pageState === PAGE_STATE.INPUT ||
          pageState === PAGE_STATE.PARSING_JD ||
          pageState === PAGE_STATE.ERROR) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left — resume import */}
            <div className="space-y-4">
              {/* Step indicator */}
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
                      {resumeData.skills?.length
                        ? ` · ${resumeData.skills.length} skills`
                        : ""}
                      {resumeData.experience?.length
                        ? ` · ${resumeData.experience.length} roles`
                        : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => setResumeData(null)}
                    className="text-xs text-gray-400 hover:text-red-500 font-semibold transition-colors shrink-0"
                  >
                    Change
                  </button>
                </Motion.div>
              ) : (
                <ImportAndParseResume handleResumeImport={handleResumeImport} />
              )}
            </div>

            {/* Right — JD input */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center text-xs">
                  2
                </span>
                Paste Job Description
              </div>
              <JDInputPanel
                jdText={jdText}
                setJdText={setJdText}
                parsedJD={parsedJD}
                onParse={handleParseJD}
                parsing={pageState === PAGE_STATE.PARSING_JD}
              />
            </div>
          </div>
        )}

        {/* Analyze button */}
        {(pageState === PAGE_STATE.INPUT || pageState === PAGE_STATE.ERROR) && (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <button
              onClick={handleMatch}
              disabled={!canMatch}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              style={{
                background: canMatch
                  ? "linear-gradient(135deg, #7c3aed, #0ea5e9)"
                  : "#d1d5db",
              }}
            >
              <Target className="w-4 h-4" />
              Analyze My Match
              <ArrowRight className="w-4 h-4" />
            </button>
            {!resumeData && (
              <p className="text-xs text-gray-400">Upload your resume first</p>
            )}
            {resumeData && !parsedJD && (
              <p className="text-xs text-gray-400">Parse the JD first</p>
            )}
          </Motion.div>
        )}

        {/* ── LOADING STATE ──────────────────────────────────────────────── */}
        {pageState === PAGE_STATE.MATCHING && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 gap-4"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
              </div>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900">
                Running semantic analysis…
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Comparing your resume against{" "}
                {parsedJD?.required_skills?.length || "all"} required skills
              </p>
            </div>
          </Motion.div>
        )}

        {/* ── RESULTS STATE ──────────────────────────────────────────────── */}
        {pageState === PAGE_STATE.RESULTS && matchResult && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Top row — score + stats */}
            <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
              {/* Score card */}
              <Motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 flex flex-col items-center gap-4 min-w-[220px]"
              >
                <ScoreRing score={matchResult.overall_score} />
                <div className="text-center">
                  <p
                    className="text-base font-black"
                    style={{ color: scoreConfig.color }}
                  >
                    {scoreConfig.label}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    vs {parsedJD?.title || "the role"}
                  </p>
                </div>
                {matchResult.title_match !== null && (
                  <div className="w-full bg-gray-50 rounded-xl px-3 py-2.5 text-center border border-gray-100">
                    <p className="text-xs text-gray-400">Title match</p>
                    <p className="text-sm font-bold text-gray-700 mt-0.5">
                      {Math.round(matchResult.title_match * 100)}%
                    </p>
                  </div>
                )}
              </Motion.div>

              {/* Stats grid */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <StatCard
                    label="Matched Skills"
                    value={matchResult.matched_count}
                    sub={`of ${matchResult.total_required} required`}
                    icon={CheckCircle2}
                    color="#10b981"
                  />
                  <StatCard
                    label="Partial Match"
                    value={matchResult.partial_count}
                    sub="needs strengthening"
                    icon={Minus}
                    color="#f59e0b"
                  />
                  <StatCard
                    label="Missing Skills"
                    value={matchResult.missing_count}
                    sub="to add or highlight"
                    icon={XCircle}
                    color="#ef4444"
                  />
                  <StatCard
                    label="Skill Coverage"
                    value={`${matchResult.skill_coverage}%`}
                    sub="matched + partial"
                    icon={BarChart3}
                    color="#7c3aed"
                  />
                </div>

                {/* Coverage bar */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-gray-900 text-sm">
                      Skill Coverage Breakdown
                    </h3>
                    <span className="text-xs text-gray-400">
                      {matchResult.total_required} required skills total
                    </span>
                  </div>
                  <CoverageBar
                    matched={matchResult.matched_count}
                    partial={matchResult.partial_count}
                    missing={matchResult.missing_count}
                  />
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      Matched ({matchResult.matched_count})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      Partial ({matchResult.partial_count})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
                      Missing ({matchResult.missing_count})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main content row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Skills breakdown — 2/3 */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">Skills Breakdown</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Semantic similarity scores — phrases and related terms are
                    matched, not just keywords
                  </p>
                </div>
                <div className="p-6 space-y-6">
                  <SkillSection
                    title={`✓ Matched (${matchResult.matched_count})`}
                    skills={matchResult.matched}
                    status="matched"
                  />
                  <SkillSection
                    title={`~ Partial match (${matchResult.partial_count})`}
                    skills={matchResult.partial}
                    status="partial"
                  />
                  <SkillSection
                    title={`✗ Missing (${matchResult.missing_count})`}
                    skills={matchResult.missing}
                    status="missing"
                  />
                </div>
              </div>

              {/* Action panel — 1/3 */}
              <div className="space-y-5">
                {/* Strengths */}
                {matchResult.strengths.length > 0 && (
                  <Motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                  >
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Star className="w-4 h-4 text-emerald-600" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm">
                        Your Strengths
                      </h3>
                    </div>
                    <ul className="space-y-2.5">
                      {matchResult.strengths.map((s, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-gray-600"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </Motion.div>
                )}

                {/* Action gaps */}
                {matchResult.gaps.length > 0 && (
                  <Motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                  >
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                        <Lightbulb className="w-4 h-4 text-amber-600" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm">
                        Recommended Actions
                      </h3>
                    </div>
                    <ul className="space-y-2.5">
                      {matchResult.gaps.map((g, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-gray-600"
                        >
                          <ArrowRight className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                          {g}
                        </li>
                      ))}
                    </ul>
                  </Motion.div>
                )}

                {/* JD snapshot */}
                <Motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                >
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-sky-600" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-sm">
                      Role Details
                    </h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Title", value: parsedJD?.title },
                      { label: "Company", value: parsedJD?.company },
                      { label: "Location", value: parsedJD?.location },
                      { label: "Type", value: parsedJD?.employment_type },
                      {
                        label: "Experience",
                        value: parsedJD?.experience_years
                          ? `${parsedJD.experience_years}+ years`
                          : null,
                      },
                    ]
                      .filter((i) => i.value)
                      .map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-gray-400 text-xs">
                            {item.label}
                          </span>
                          <span className="text-gray-700 font-semibold text-xs text-right truncate max-w-[60%]">
                            {item.value}
                          </span>
                        </div>
                      ))}
                  </div>
                </Motion.div>

                {/* CTAs */}
                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={() => router.push("/tools/resume-parser/single")}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
                    style={{
                      background: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                    }}
                  >
                    <TrendingUp className="w-4 h-4" /> Optimize My Resume
                  </button>
                  <button
                    onClick={handleReset}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> Analyze Another Role
                  </button>
                </div>
              </div>
            </div>

            {/* Preferred skills (if any) */}
            {parsedJD?.preferred_skills?.length > 0 && (
              <Motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
              >
                <h3 className="font-bold text-gray-900 text-sm mb-1">
                  Preferred / Nice-to-have Skills
                </h3>
                <p className="text-xs text-gray-400 mb-4">
                  These weren't counted in your score — they're a bonus if you
                  have them.
                </p>
                <div className="flex flex-wrap gap-2">
                  {parsedJD.preferred_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </Motion.div>
            )}
          </Motion.div>
        )}
      </div>
    </div>
  );
}
