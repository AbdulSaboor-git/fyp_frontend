"use client";

// =============================================================================
// /tools/interview-prep/page.jsx — Interview Questions Generator (PUBLIC)
//
// 📁 src/app/(public)/tools/interview-prep/page.jsx
// =============================================================================

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Loader2,
  ArrowRight,
  RefreshCw,
  Copy,
  CheckCircle2,
  AlertCircle,
  Download,
  ChevronDown,
  ChevronUp,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import JDInput from "@/components/ui/inputJD";

const PAGE_STATE = {
  INPUT: "input",
  GENERATING: "generating",
  RESULTS: "results",
  ERROR: "error",
};

const CATEGORY_CONFIG = {
  technical: {
    label: "Technical",
    color: "#6366f1",
    bg: "#eef2ff",
    border: "#c7d2fe",
    emoji: "⚙️",
  },
  behavioural: {
    label: "Behavioural",
    color: "#f59e0b",
    bg: "#fef3c7",
    border: "#fcd34d",
    emoji: "🤝",
  },
  role_specific: {
    label: "Role-Specific",
    color: "#0ea5e9",
    bg: "#e0f2fe",
    border: "#7dd3fc",
    emoji: "🎯",
  },
  culture: {
    label: "Culture & Situational",
    color: "#10b981",
    bg: "#d1fae5",
    border: "#6ee7b7",
    emoji: "🌱",
  },
};

function QuestionCard({ question, index }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const cat = CATEGORY_CONFIG[question.category] || CATEGORY_CONFIG.technical;

  const handleCopy = async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(
      `Q: ${question.question}\n\nA: ${question.model_answer}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-5 py-4 flex items-start gap-4 hover:bg-gray-50/50 transition-colors text-left"
      >
        <div
          className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0"
          style={{ backgroundColor: cat.bg }}
        >
          {cat.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm leading-snug">
            {question.question}
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-2 mt-0.5">
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="px-5 pb-5 border-t pt-4"
              style={{
                borderColor: cat.border,
                backgroundColor: cat.bg + "80",
              }}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="text-xs font-bold" style={{ color: cat.color }}>
                  Model Answer
                </p>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700 shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-green-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy Q&A
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {question.model_answer}
              </p>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </Motion.div>
  );
}

function CategorySection({ category, questions, catIndex }) {
  const cat = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.technical;
  return (
    <Motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: catIndex * 0.1 }}
      className="space-y-3"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
          style={{ backgroundColor: cat.bg, border: `1px solid ${cat.border}` }}
        >
          {cat.emoji}
        </div>
        <div>
          <h3 className="font-black text-gray-900 text-base">{cat.label}</h3>
          <p className="text-xs text-gray-400">
            {questions.length} question{questions.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
      <div className="space-y-2.5">
        {questions.map((q, i) => (
          <QuestionCard key={i} question={q} index={i} />
        ))}
      </div>
    </Motion.div>
  );
}

export default function InterviewPrepPage() {
  const router = useRouter();
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } =
    useToolGate("interview-prep");

  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);
  const [resumeData, setResumeData] = useState(null);
  const [jdText, setJdText] = useState("");
  const [questionCount, setQuestionCount] = useState(15);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleResumeImport = useCallback((parsed) => {
    setResumeData(parsed);
  }, []);

  const handleGenerate = async () => {
    if (!resumeData || jdText.trim().length < 50) return;
    if (!checkGate()) return;

    setPageState(PAGE_STATE.GENERATING);
    setError("");

    try {
      const res = await apiFetch("/interview/generate", {
        method: "POST",
        body: JSON.stringify({
          resumeData,
          jobDescription: jdText,
          questionCount,
        }),
      });
      const data = await res.json();
      if (!data.success || !data.result) {
        setError(data.message || "Generation failed. Please try again.");
        setPageState(PAGE_STATE.ERROR);
        return;
      }
      setResult(data.result);
      setPageState(PAGE_STATE.RESULTS);
    } catch {
      setError("Something went wrong. Please try again.");
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const groupedQuestions = result?.questions
    ? result.questions.reduce((acc, q) => {
        const cat = q.category || "technical";
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(q);
        return acc;
      }, {})
    : {};

  const categoryOrder = [
    "technical",
    "behavioural",
    "role_specific",
    "culture",
  ];

  const handleDownload = () => {
    if (!result?.markdown) return;
    const blob = new Blob([result.markdown], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview_questions_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setPageState(PAGE_STATE.INPUT);
    setResumeData(null);
    setJdText("");
    setQuestionCount(15);
    setResult(null);
    setError("");
  };

  const canGenerate =
    resumeData &&
    jdText.trim().length >= 50 &&
    pageState !== PAGE_STATE.GENERATING;

  return (
    <>
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Interview Prep" onClose={closeGate} />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#fafafa]">
        {/* Hero */}
        <div className="relative overflow-hidden border-b border-gray-100 bg-white">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse, #7c3aed 0%, transparent 60%)",
            }}
          />
          <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <AutoBreadcrumb />
              <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
            </div>
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-6"
            >
              <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <FileText className="w-3.5 h-3.5" />
                AI-Powered · Role-Specific · With Model Answers
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
                Interview Prep
              </h1>
              <p className="text-gray-500 text-base max-w-xl">
                Get targeted interview questions with model answers tailored to
                your experience and the job. Technical, behavioural,
                role-specific, and culture questions — all in one place.
              </p>
            </Motion.div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* ── INPUT ───────────────────────────────────────────────────── */}
          {(pageState === PAGE_STATE.INPUT ||
            pageState === PAGE_STATE.ERROR) && (
            <div className="space-y-6">
              {pageState === PAGE_STATE.ERROR && error && (
                <Motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-sm text-red-700">{error}</p>
                  <button
                    onClick={() => setPageState(PAGE_STATE.INPUT)}
                    className="ml-auto text-xs font-semibold text-red-600 hover:underline shrink-0"
                  >
                    Retry
                  </button>
                </Motion.div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left */}
                <div className="space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center shrink-0">
                        1
                      </div>
                      Upload Your Resume
                    </h2>
                    {resumeData ? (
                      <Motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl border border-green-200 shadow-sm p-5 flex items-center gap-4"
                      >
                        <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">
                            {resumeData.contact?.name || "Resume loaded"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {resumeData.experience?.length || 0} roles ·{" "}
                            {resumeData.skills?.length || 0} skills
                          </p>
                        </div>
                        <button
                          onClick={() => setResumeData(null)}
                          className="text-xs text-gray-400 hover:text-gray-600 font-semibold shrink-0"
                        >
                          Change
                        </button>
                      </Motion.div>
                    ) : (
                      <ImportAndParseResume
                        handleResumeImport={handleResumeImport}
                        title={"Interview Questions Generator"}
                        subtitle={
                          "Upload a resume to start generating tailored interview questions"
                        }
                      />
                    )}
                  </div>

                  {/* Question count */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
                    <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center shrink-0">
                        3
                      </div>
                      Number of Questions
                    </h2>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={5}
                        max={20}
                        value={questionCount}
                        onChange={(e) =>
                          setQuestionCount(parseInt(e.target.value))
                        }
                        className="flex-1 accent-violet-600"
                      />
                      <span className="w-10 text-center font-black text-violet-700 text-lg shrink-0">
                        {questionCount}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      Distributed across technical, behavioural, role-specific,
                      and culture categories
                    </p>
                  </div>
                </div>

                {/* Right: JD */}
                <JDInput jdText={jdText} setJdText={setJdText} />
              </div>

              <Motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="px-8 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                style={{
                  background: canGenerate
                    ? "linear-gradient(135deg, #7c3aed, #6366f1)"
                    : "#d1d5db",
                }}
              >
                <FileText className="w-4 h-4" />
                Generate {questionCount} Questions
                <ArrowRight className="w-4 h-4" />
              </Motion.button>
            </div>
          )}

          {/* ── LOADING ─────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.GENERATING && (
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
                  Generating {questionCount} questions…
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Analysing your experience · Tailoring to the role · Writing
                  model answers
                </p>
              </div>
            </Motion.div>
          )}

          {/* ── RESULTS ─────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.RESULTS && result && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-black text-gray-900 text-lg">
                    {result.questions.length} Questions Ready
                  </h2>
                  <p className="text-sm text-gray-400">
                    For {result.job_title} · Click any question to see the model
                    answer
                  </p>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all"
                  >
                    <Download className="w-4 h-4" /> Download All
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" /> New Session
                  </button>
                </div>
              </div>

              {/* Category breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categoryOrder.map((cat) => {
                  const cfg = CATEGORY_CONFIG[cat];
                  const count = groupedQuestions[cat]?.length || 0;
                  if (!count) return null;
                  return (
                    <div
                      key={cat}
                      className="bg-white rounded-xl border shadow-sm p-3 text-center"
                      style={{ borderColor: cfg.border }}
                    >
                      <p className="text-2xl mb-1">{cfg.emoji}</p>
                      <p className="font-black text-gray-900 text-lg">
                        {count}
                      </p>
                      <p className="text-xs text-gray-400">{cfg.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-8">
                {categoryOrder.map((cat, i) => {
                  const questions = groupedQuestions[cat];
                  if (!questions?.length) return null;
                  return (
                    <CategorySection
                      key={cat}
                      category={cat}
                      questions={questions}
                      catIndex={i}
                    />
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push("/tools/cover-letter")}
                  className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                  style={{
                    background: "linear-gradient(135deg, #f97316, #ef4444)",
                  }}
                >
                  <Sparkles className="w-4 h-4" /> Generate Cover Letter
                </button>
                <button
                  onClick={() => router.push("/tools/optimize-resume")}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Optimise Resume
                </button>
              </div>
            </Motion.div>
          )}
        </div>
      </div>
    </>
  );
}
