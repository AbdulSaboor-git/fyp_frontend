"use client";

// =============================================================================
// processing/page.jsx  — Page 3: Optimizing (API in flight)
//
// On mount:
//   1. Reads submittedResume + mode + jdText from store
//   2. Fires the optimisation + ATS scoring APIs in parallel
//   3. On success → writes results to store → navigates to /results
//   4. On failure → shows error with back button → user can go back to /review
//
// Guards: if no submittedResume in store, redirects to /setup.
// Re-entry guard: if results already exist in store, goes straight to /results.
// =============================================================================

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";

import { useOptimizeStore } from "../_hooks/useOptimizeStore";
import OptimizingScreen from "../_components/OptimizingScreen";
import { buildDiffSections, MODE } from "../_components/constants";
import { StepIndicator } from "../setup/page";

// ---------------------------------------------------------------------------
// ATS helper
// ---------------------------------------------------------------------------
async function fetchATSScore(resumeData, parsedJD = null) {
  const res = await apiFetch("/ats/score", {
    method: "POST",
    body: JSON.stringify({ resumeData, parsedJD }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || "ATS scoring failed");
  return data.result;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function ProcessingPage() {
  const router = useRouter();
  const { gateBlocked, checkGate, closeGate } = useToolGate("optimize-resume");

  const {
    submittedResume,
    mode,
    jdText,
    hasResults,
    setOptimizedResume,
    setChangeMap,
    setKeywords,
    setDiffSections,
    setBeforeATS,
    setAfterATS,
  } = useOptimizeStore();

  const [error, setError] = useState("");
  const hasFired = useRef(false);

  useEffect(() => {
    // Guard: no submitted resume → go back to setup
    if (!submittedResume) {
      router.replace("/tools/optimize-resume");
      return;
    }

    // Guard: results already computed → skip processing, go straight to results
    if (hasResults) {
      router.replace("/tools/optimize-resume/results");
      return;
    }

    // Prevent double-fire in React StrictMode
    if (hasFired.current) return;
    hasFired.current = true;

    if (!checkGate()) return;

    runOptimization();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runOptimization() {
    setError("");

    try {
      let parsedJD = null;

      // Parse JD (non-fatal)
      if (mode === MODE.JOB_SPECIFIC && jdText.trim()) {
        try {
          const jdRes = await apiFetch("/jd/parse", {
            method: "POST",
            body: JSON.stringify({ text: jdText }),
          });
          const jdData = await jdRes.json();
          if (jdData.success) parsedJD = jdData.parsedJD;
        } catch {
          /* non-fatal */
        }
      }

      // Fire ATS before + optimise in parallel
      const [beforeScore, optimizeRes] = await Promise.all([
        fetchATSScore(submittedResume, parsedJD).catch(() => null),
        apiFetch("/optimize/resume", {
          method: "POST",
          body: JSON.stringify({
            resumeData: submittedResume,
            jobDescription: mode === MODE.JOB_SPECIFIC ? jdText : null,
            mode,
          }),
        }),
      ]);

      const optimizeData = await optimizeRes.json();
      if (!optimizeData.success || !optimizeData.result) {
        throw new Error(
          optimizeData.message || "Optimization failed. Please try again.",
        );
      }

      const { optimized_resume, change_map, keywords_used } =
        optimizeData.result;

      const afterScore = await fetchATSScore(optimized_resume, parsedJD).catch(
        () => null,
      );

      // Write everything to store
      setOptimizedResume(optimized_resume);
      setChangeMap(change_map);
      setKeywords(keywords_used || []);
      setDiffSections(
        buildDiffSections(submittedResume, optimized_resume, change_map),
      );
      setBeforeATS(beforeScore);
      setAfterATS(afterScore);

      // Navigate to results
      router.push("/tools/optimize-resume/results");
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Please check your connection and try again.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Optimizer" onClose={closeGate} />
        )}
      </AnimatePresence>

      {/* Slim header */}
      <div className="border-b border-gray-100 bg-white px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-black text-gray-900 text-lg">Resume Optimizer</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <StepIndicator current={3} />

        <AnimatePresence mode="wait">
          {error ? (
            <Motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 gap-6"
            >
              <div className="bg-red-50 border border-red-200 rounded-2xl px-6 py-5 flex items-start gap-3 max-w-lg w-full">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-red-800 mb-1">
                    Optimization failed
                  </p>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/tools/optimize-resume/review")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Review
                </button>
                <button
                  onClick={() => {
                    hasFired.current = false;
                    setError("");
                    runOptimization();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-all"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            </Motion.div>
          ) : (
            <Motion.div
              key="optimizing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <OptimizingScreen mode={mode} />
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
