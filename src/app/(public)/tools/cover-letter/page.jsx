"use client";

// =============================================================================
// /tools/cover-letter/page.jsx — Cover Letter Generator (PUBLIC)
//
// 📁 src/app/(public)/tools/cover-letter/page.jsx
//
// Flow:
//   STEP 1 — Import & parse resume (via ImportAndParseResume)
//   STEP 2 — Paste job description + select tone
//   STEP 3 — POST /api/cover-letter/generate  [gated by useToolGate]
//   STEP 4 — Display markdown cover letter, copy/download
// =============================================================================

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Loader2,
  ArrowRight,
  RefreshCw,
  Copy,
  CheckCircle2,
  AlertCircle,
  Download,
  FileText,
  Wand2,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import JDInput from "@/components/ui/inputJD";

// =============================================================================
// Constants
// =============================================================================
const PAGE_STATE = {
  INPUT: "input",
  GENERATING: "generating",
  RESULTS: "results",
  ERROR: "error",
};

const TONE_OPTIONS = [
  {
    id: "professional",
    label: "Professional",
    desc: "Formal, measured, confident",
    color: "#6366f1",
    bg: "#eef2ff",
  },
  {
    id: "enthusiastic",
    label: "Enthusiastic",
    desc: "Energetic, passionate, warm",
    color: "#f97316",
    bg: "#fff7ed",
  },
  {
    id: "concise",
    label: "Concise",
    desc: "Short, punchy, direct",
    color: "#10b981",
    bg: "#ecfdf5",
  },
];

// =============================================================================
// Simple markdown → HTML renderer (no external dependency)
// =============================================================================
function renderMarkdown(text) {
  if (!text) return "";
  return text
    .split("\n\n")
    .map((para) => para.trim())
    .filter(Boolean)
    .map((para) => `<p class="mb-4 leading-relaxed text-gray-700">${para}</p>`)
    .join("");
}

// =============================================================================
// Main Page
// =============================================================================
export default function CoverLetterPage() {
  const router = useRouter();
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } =
    useToolGate("cover-letter");

  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);
  const [resumeData, setResumeData] = useState(null);
  const [jdText, setJdText] = useState("");
  const [tone, setTone] = useState("professional");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleResumeImport = useCallback((parsed) => {
    setResumeData(parsed);
  }, []);

  const handleGenerate = async () => {
    if (!resumeData || jdText.trim().length < 50) return;
    if (!checkGate()) return; // gate check — shows modal if blocked

    setPageState(PAGE_STATE.GENERATING);
    setError("");

    try {
      const res = await apiFetch("/cover-letter/generate", {
        method: "POST",
        body: JSON.stringify({
          resumeData,
          jobDescription: jdText,
          tone,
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
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setPageState(PAGE_STATE.ERROR);
    }
  };

  const handleCopy = async () => {
    if (!result?.cover_letter) return;
    await navigator.clipboard.writeText(result.cover_letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result?.cover_letter) return;
    const blob = new Blob([result.cover_letter], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cover_letter_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setPageState(PAGE_STATE.INPUT);
    setResumeData(null);
    setJdText("");
    setTone("professional");
    setResult(null);
    setError("");
  };

  const canGenerate =
    resumeData &&
    jdText.trim().length >= 50 &&
    pageState !== PAGE_STATE.GENERATING;

  const selectedTone = TONE_OPTIONS.find((t) => t.id === tone);

  return (
    <>
      {/* Trial gate modal — AnimatePresence for smooth exit */}
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal
            toolName="Cover Letter Generator"
            onClose={closeGate}
          />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#fafafa]">
        {/* Hero */}
        <div className="relative overflow-hidden border-b border-gray-100 bg-white">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse, #f97316 0%, transparent 60%)",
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
              <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered · Tailored to Your Resume
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
                Cover Letter Generator
              </h1>
              <p className="text-gray-500 text-base max-w-xl">
                Generate a personalised, compelling cover letter in seconds.
                Draws only from your resume — no generic filler.
              </p>
            </Motion.div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* ── INPUT ─────────────────────────────────────────────────────── */}
          {(pageState === PAGE_STATE.INPUT ||
            pageState === PAGE_STATE.ERROR) && (
            <div className="space-y-6">
              {/* Error banner */}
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
                {/* Left: Resume + Tone */}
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
                            {resumeData.projects?.length || 0} projects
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
                        title={"Cover Letter Generator"}
                        subtitle={
                          "Upload a resume to start generating your cover letter"
                        }
                      />
                    )}
                  </div>

                  {/* Tone selector */}
                  <div className="space-y-3">
                    <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center shrink-0">
                        3
                      </div>
                      Choose Tone
                    </h2>
                    <div className="grid grid-cols-3 gap-2.5">
                      {TONE_OPTIONS.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setTone(t.id)}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            tone === t.id
                              ? "shadow-sm"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          style={
                            tone === t.id
                              ? { borderColor: t.color, backgroundColor: t.bg }
                              : {}
                          }
                        >
                          <p
                            className="font-bold text-xs mb-0.5"
                            style={{
                              color: tone === t.id ? t.color : "#374151",
                            }}
                          >
                            {t.label}
                          </p>
                          <p className="text-xs text-gray-400 leading-tight">
                            {t.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: JD */}
                <JDInput jdText={jdText} setJdText={setJdText} />
              </div>

              {/* Generate button */}
              <Motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="px-8 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                style={{
                  background: canGenerate
                    ? "linear-gradient(135deg, #f97316, #ef4444)"
                    : "#d1d5db",
                }}
              >
                <Sparkles className="w-4 h-4" />
                Generate Cover Letter
                <ArrowRight className="w-4 h-4" />
              </Motion.button>
            </div>
          )}

          {/* ── LOADING ─────────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.GENERATING && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-5"
            >
              <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900">
                  Writing your cover letter…
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Analysing role · Matching your experience · Crafting{" "}
                  {selectedTone?.label.toLowerCase()} prose
                </p>
              </div>
            </Motion.div>
          )}

          {/* ── RESULTS ─────────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.RESULTS && result && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-5"
            >
              {/* Toolbar */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-black text-gray-900 text-lg">
                    Cover Letter Ready
                  </h2>
                  <p className="text-sm text-gray-400">
                    For {result.job_title} · ~{result.word_count} words ·{" "}
                    <span className="capitalize">{tone}</span> tone
                  </p>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-green-600" />{" "}
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Text
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-all"
                  >
                    <Download className="w-4 h-4" /> Download .txt
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" /> New Letter
                  </button>
                </div>
              </div>

              {/* Tone picker in results */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-400 font-semibold">
                  Change tone:
                </span>
                {TONE_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTone(t.id);
                      setPageState(PAGE_STATE.INPUT);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      tone === t.id
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Letter body */}
              <Motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="px-6 sm:px-8 py-6 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-700">
                    {result.candidate_name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Applying for: {result.job_title}
                  </p>
                </div>
                <div
                  className="px-6 sm:px-8 py-6 text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(result.cover_letter),
                  }}
                />
              </Motion.div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push("/tools/interview-prep")}
                  className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #6366f1)",
                  }}
                >
                  <FileText className="w-4 h-4" /> Prep for Interview
                </button>
                <button
                  onClick={() => router.push("/tools/optimize-resume")}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                >
                  <Wand2 className="w-4 h-4" /> Optimise Resume
                </button>
              </div>
            </Motion.div>
          )}
        </div>
      </div>
    </>
  );
}
