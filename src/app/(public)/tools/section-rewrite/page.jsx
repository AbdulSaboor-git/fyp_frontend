"use client";

// =============================================================================
// /tools/section-rewrite/page.jsx — Section Rewriter (PUBLIC)
//
// 📁 src/app/(public)/tools/section-rewrite/page.jsx
// =============================================================================

import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Wand2,
  Loader2,
  ArrowRight,
  RefreshCw,
  Copy,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";

const PAGE_STATE = {
  INPUT: "input",
  REWRITING: "rewriting",
  RESULTS: "results",
  ERROR: "error",
};

const EXAMPLES = [
  "Responsible for managing the team, doing code reviews, and fixing bugs",
  "Helped with deployments and worked on CI/CD pipelines",
  "Was in charge of building features for the React frontend",
];

export default function SectionRewritePage() {
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } =
    useToolGate("section-rewrite");

  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);
  const [sectionText, setSectionText] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleRewrite = async () => {
    const trimmed = sectionText.trim();
    if (trimmed.length < 20) return;
    if (!checkGate()) return;

    setPageState(PAGE_STATE.REWRITING);
    setError("");

    try {
      const res = await apiFetch("/section-rewrite", {
        method: "POST",
        body: JSON.stringify({ sectionText: trimmed, context: context.trim() }),
      });
      const data = await res.json();
      if (!data.success || !data.result) {
        setError(data.message || "Rewrite failed. Please try again.");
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

  const handleCopy = async () => {
    if (!result?.rewritten_text) return;
    await navigator.clipboard.writeText(result.rewritten_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setPageState(PAGE_STATE.INPUT);
    setSectionText("");
    setContext("");
    setResult(null);
    setError("");
  };

  const handleRewriteAgain = () => {
    setPageState(PAGE_STATE.INPUT);
    setResult(null);
    setError("");
  };

  const canRewrite =
    sectionText.trim().length >= 20 && pageState !== PAGE_STATE.REWRITING;

  return (
    <>
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Section Rewriter" onClose={closeGate} />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#fafafa]">
        {/* Hero */}
        <div className="relative overflow-hidden border-b border-gray-100 bg-white">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(ellipse, #ec4899 0%, transparent 60%)" }}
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
              <div className="inline-flex items-center gap-2 bg-pink-50 border border-pink-200 text-pink-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <Wand2 className="w-3.5 h-3.5" />
                AI-Powered · No Upload Needed
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
                Section Rewriter
              </h1>
              <p className="text-gray-500 text-base max-w-xl">
                Paste any resume section and get AI-powered rewrites that are
                concise, quantified, and recruiter-ready.
              </p>
            </Motion.div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Tip banner */}
          <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-pink-500 mt-0.5 shrink-0" />
            <p className="text-sm text-pink-800">
              <span className="font-bold">How it works: </span>
              Paste any section — experience bullets, a summary, skills list, project description.
              Every bullet gets rewritten with a strong action verb, quantified metrics, and tight formatting.
            </p>
          </div>

          {/* ── INPUT / ERROR ───────────────────────────────────────────── */}
          {(pageState === PAGE_STATE.INPUT || pageState === PAGE_STATE.ERROR) && (
            <div className="space-y-5">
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

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* Main input — 3/5 */}
                <div className="lg:col-span-3 space-y-4">
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <label className="block text-sm font-bold text-gray-900 mb-3">
                      Paste Your Resume Section
                    </label>
                    <textarea
                      value={sectionText}
                      onChange={(e) => setSectionText(e.target.value)}
                      placeholder={"Example:\n" + EXAMPLES.join("\n")}
                      rows={10}
                      className="w-full text-sm text-gray-700 bg-transparent outline-none resize-none placeholder:text-gray-400 leading-relaxed"
                    />
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span
                        className={`text-xs font-medium ${
                          sectionText.trim().length < 20 ? "text-gray-400" : "text-green-600"
                        }`}
                      >
                        {sectionText.trim().length < 20
                          ? `${20 - sectionText.trim().length} more chars needed`
                          : `✓ ${sectionText.trim().length} characters`}
                      </span>
                      {sectionText.length > 0 && (
                        <button
                          onClick={() => setSectionText("")}
                          className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={handleRewrite}
                    disabled={!canRewrite}
                    className="px-8 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                    style={{
                      background: canRewrite
                        ? "linear-gradient(135deg, #ec4899, #7c3aed)"
                        : "#d1d5db",
                    }}
                  >
                    <Wand2 className="w-4 h-4" />
                    Rewrite Section
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Side panel — 2/5 */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <label className="block text-sm font-bold text-gray-900 mb-1">
                      Target Role{" "}
                      <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <p className="text-xs text-gray-400 mb-3">
                      Helps tailor vocabulary and emphasis to the role
                    </p>
                    <input
                      type="text"
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="e.g. Senior Backend Engineer at a fintech startup"
                      className="w-full text-sm text-gray-700 bg-gray-50 rounded-xl border border-gray-200 px-3 py-2.5 outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 placeholder:text-gray-400"
                    />
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <p className="text-xs font-bold text-gray-900 mb-3">Rewrite Rules Applied</p>
                    <ul className="space-y-2">
                      {[
                        "Starts with strong action verb",
                        "Quantified with metrics (%, $, users…)",
                        "Verb + What + How + Result format",
                        "Max 2 lines per bullet",
                        "Zero filler phrases removed",
                      ].map((rule, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── LOADING ─────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.REWRITING && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-5"
            >
              <div className="w-16 h-16 rounded-2xl bg-pink-50 border border-pink-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900">Rewriting your section…</p>
                <p className="text-sm text-gray-400 mt-1">
                  Applying action verbs · Adding metrics · Removing filler
                </p>
              </div>
            </Motion.div>
          )}

          {/* ── RESULTS ─────────────────────────────────────────────────── */}
          {pageState === PAGE_STATE.RESULTS && result && (
            <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-black text-gray-900 text-lg">Section Rewritten</h2>
                  <p className="text-sm text-gray-400">
                    {result.original_line_count} line{result.original_line_count !== 1 ? "s" : ""} in →{" "}
                    {result.rewritten_line_count} line{result.rewritten_line_count !== 1 ? "s" : ""} out
                  </p>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
                  >
                    {copied ? (
                      <><CheckCircle2 className="w-4 h-4 text-green-600" /> Copied!</>
                    ) : (
                      <><Copy className="w-4 h-4" /> Copy Result</>
                    )}
                  </button>
                  <button
                    onClick={handleRewriteAgain}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 transition-all"
                  >
                    <Wand2 className="w-4 h-4" /> Rewrite Again
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" /> New Section
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-red-50 border border-red-100 rounded-2xl p-5"
                >
                  <p className="text-xs font-bold text-red-500 mb-3">BEFORE</p>
                  <div className="space-y-2">
                    {sectionText.trim().split("\n").filter(Boolean).map((line, i) => (
                      <p key={i} className="text-sm text-red-800 leading-relaxed">{line}</p>
                    ))}
                  </div>
                </Motion.div>

                <Motion.div
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-green-50 border border-green-100 rounded-2xl p-5"
                >
                  <p className="text-xs font-bold text-green-600 mb-3">AFTER</p>
                  <div className="space-y-2">
                    {result.rewritten_text.split("\n").filter(Boolean).map((line, i) => (
                      <p key={i} className="text-sm text-green-800 leading-relaxed">{line}</p>
                    ))}
                  </div>
                </Motion.div>
              </div>

              <p className="text-xs text-gray-400 text-center">
                Copy the result above and paste it directly into your resume.
              </p>
            </Motion.div>
          )}
        </div>
      </div>
    </>
  );
}
