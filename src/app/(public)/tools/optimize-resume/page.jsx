"use client";

// =============================================================================
// /tools/optimize-resume/page.jsx — Resume Optimizer (v3)
//
// State machine: INPUT → REVIEW → OPTIMIZING → RESULTS
//                                     ↑ on error, returns to REVIEW (data intact)
//
// Key data:
//   parsedResume    — raw parse output, seeds review editor, never mutated after
//   submittedResume — snapshot of editor.resumeData at "Proceed" click
//                     = ATS "before" + diff "before" + revert source
//   optimizedResume — from API, seeds editor after optimization
//   editor          — mutable resume state across review and results stages
// =============================================================================

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { useReactToPrint } from "react-to-print";
import {
  Sparkles,
  FileText,
  AlertCircle,
  SlidersHorizontal,
  Tag,
  ChevronRight,
  History,
} from "lucide-react";

import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";
import ResumeEditForm from "@/app/(public)/tools/resume-parser/_shared/components/ResumeEditForm";
import TemplateSelectorModal from "@/app/(public)/tools/resume-parser/_shared/components/templateSelectorModal";
import { useResumeEditor } from "@/app/(public)/tools/resume-parser/_shared/hooks/useResumeEditor";
import { useSaveResume } from "@/app/(public)/tools/resume-parser/_shared/hooks/useSaveResume";
import { exportResumePdf } from "@/app/(public)/tools/resume-parser/_shared/utils/exportResumePdf";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import { apiFetch } from "@/lib/api";
import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";

import { STAGE, MODE, buildDiffSections } from "./_components/constants";
import {
  ModeSelector,
  JobDescriptionInput,
  KeywordBadges,
} from "./_components/ui-bits";
import OptimizingScreen from "./_components/OptimizingScreen";
import ReviewStage from "./_components/ReviewStage";
import ResultsToolbar from "./_components/ResultsToolbar";
import ScoreComparison from "./_components/ScoreComparison";
import DiffCard from "./_components/DiffCard";

// ---------------------------------------------------------------------------
// ATS score helper — throws on failure so callers can handle errors explicitly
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

// =============================================================================
// Page
// =============================================================================
export default function OptimizeResumePage() {
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } =
    useToolGate("optimize-resume");
  const router = useRouter();
  const resumeRef = useRef(null);

  // ── Stage & mode ─────────────────────────────────────────────────────────
  const [stage, setStage] = useState(STAGE.INPUT);
  const [mode, setMode] = useState(MODE.JOB_SPECIFIC);

  // ── Resume data ───────────────────────────────────────────────────────────
  const [parsedResume, setParsedResume] = useState(null);
  const [submittedResume, setSubmittedResume] = useState(null);
  const [optimizedResume, setOptimizedResume] = useState(null);
  const [parseConfidence, setParseConfidence] = useState(null);

  // ── JD ───────────────────────────────────────────────────────────────────
  const [jdText, setJdText] = useState("");

  // ── Optimization results ─────────────────────────────────────────────────
  const [changeMap, setChangeMap] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [diffSections, setDiffSections] = useState([]);
  const [beforeATS, setBeforeATS] = useState(null);
  const [afterATS, setAfterATS] = useState(null);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [error, setError] = useState("");
  const [showEditForm, setShowEditForm] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [pageZoom, setPageZoom] = useState(0.65);
  const [savedResumeId, setSavedResumeId] = useState(null);

  // ── Hooks ─────────────────────────────────────────────────────────────────
  const editor = useResumeEditor();
  const {
    saveResume,
    updateResume,
    saving,
    AuthGate,
    error: saveError,
  } = useSaveResume();

  const handlePrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: `${editor.resumeData?.contact?.name || "Optimised_Resume"}_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `@page { size: letter; margin: 0; } @media print { body { -webkit-print-color-adjust: exact; } }`,
  });

  // ── Parse → REVIEW ────────────────────────────────────────────────────────
  const handleResumeImport = useCallback(
    (resumeData, confidence) => {
      setParsedResume(resumeData);
      setParseConfidence(confidence ?? null);
      editor.loadFromParsed(resumeData);
      setSavedResumeId(null);
      setError("");
      setStage(STAGE.REVIEW);
    },
    [editor],
  );

  // ── REVIEW → OPTIMIZING ───────────────────────────────────────────────────
  const handleProceed = useCallback(async () => {
    if (!checkGate()) return;
    if (mode === MODE.JOB_SPECIFIC && jdText.trim().length < 50) return;

    const snapshot = structuredClone(editor.resumeData);
    setSubmittedResume(snapshot);
    setStage(STAGE.OPTIMIZING);
    setError("");

    try {
      let parsedJD = null;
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

      const [beforeScore, optimizeRes] = await Promise.all([
        fetchATSScore(snapshot, parsedJD).catch(() => null),
        apiFetch("/optimize/resume", {
          method: "POST",
          body: JSON.stringify({
            resumeData: snapshot,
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

      setOptimizedResume(optimized_resume);
      setChangeMap(change_map);
      setKeywords(keywords_used || []);
      setDiffSections(
        buildDiffSections(snapshot, optimized_resume, change_map),
      );
      setBeforeATS(beforeScore);
      setAfterATS(afterScore);
      editor.loadFromParsed(optimized_resume);
      setStage(STAGE.RESULTS);
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Please check your connection and try again.",
      );
      setStage(STAGE.REVIEW);
    }
  }, [editor, mode, jdText, checkGate]);

  // ── Revert a diff section ─────────────────────────────────────────────────
  const handleRevert = useCallback(
    (section) => {
      if (!section || !submittedResume) return;
      const updated = structuredClone(editor.resumeData);

      if (section.key === "summary") {
        updated.summary = submittedResume.summary;
      } else if (section.section === "experience") {
        const orig = submittedResume.experience?.[section.itemIdx];
        if (orig)
          updated.experience[section.itemIdx][section.field] =
            orig[section.field];
      } else if (section.section === "projects") {
        const orig = submittedResume.projects?.[section.itemIdx];
        if (orig)
          updated.projects[section.itemIdx][section.field] =
            orig[section.field];
      }

      editor.replaceResumeData(updated);
      setDiffSections((prev) => prev.filter((s) => s.key !== section.key));
    },
    [editor, submittedResume],
  );

  // ── Save to DB ────────────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (savedResumeId) {
      await updateResume(savedResumeId, {
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
      });
    } else {
      const result = await saveResume({
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        source: "optimized",
      });
      if (result?.id) setSavedResumeId(result.id);
    }
  }, [
    savedResumeId,
    editor.resumeData,
    selectedTemplate,
    saveResume,
    updateResume,
  ]);

  // ── Export PDF ────────────────────────────────────────────────────────────
  const handleExportPdf = useCallback(async () => {
    const name = editor.resumeData?.contact?.name || "Optimised_Resume";
    await exportResumePdf([
      {
        id: savedResumeId || "optimised",
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        fileName: `${name}_Optimised`,
      },
    ]);
  }, [editor.resumeData, selectedTemplate, savedResumeId]);

  // ── Full reset ────────────────────────────────────────────────────────────
  const handleReset = () => {
    setParsedResume(null);
    setSubmittedResume(null);
    setOptimizedResume(null);
    setParseConfidence(null);
    setJdText("");
    setChangeMap(null);
    setKeywords([]);
    setDiffSections([]);
    setBeforeATS(null);
    setAfterATS(null);
    setError("");
    setShowEditForm(false);
    setSavedResumeId(null);
    editor.resetToDefault();
    setStage(STAGE.INPUT);
  };

  // ── Derived values ────────────────────────────────────────────────────────
  const canProceed = mode === MODE.GENERAL || jdText.trim().length >= 50;
  const changedCount = diffSections.length;
  const scoreDelta =
    beforeATS && afterATS
      ? afterATS.overall_score - beforeATS.overall_score
      : null;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <style>{PRINT_STYLES}</style>
      <AuthGate />

      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Optimizer" onClose={closeGate} />
        )}
      </AnimatePresence>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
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

      {/* Saved Resumes CTA */}
      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mb-8"
      >
        <button
          onClick={() => router.push("/tools/optimize-resume/history")}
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
                  Access and manage all your previously optimized resumes. Edit,
                  export, or re-download them anytime.
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-blue-600 group-hover:text-blue-700 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>
        </button>
      </Motion.div>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Global error banner */}
        <AnimatePresence>
          {error && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <p className="text-sm text-red-700 flex-1">{error}</p>
              <button
                onClick={() => setError("")}
                className="text-xs font-semibold text-red-500 hover:underline"
              >
                Dismiss
              </button>
            </Motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {/* ── INPUT ─────────────────────────────────────────────────────── */}
          {stage === STAGE.INPUT && (
            <Motion.div
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <ModeSelector mode={mode} onChange={setMode} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">
                      1
                    </span>
                    Upload &amp; Parse Resume
                  </h2>
                  <ImportAndParseResume
                    handleResumeImport={handleResumeImport}
                    title="Resume Optimizer"
                    subtitle="Upload a resume to begin optimisation"
                  />
                </div>

                <div className="space-y-3">
                  <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">
                      2
                    </span>
                    {mode === MODE.JOB_SPECIFIC
                      ? "Paste Job Description"
                      : "No JD Required"}
                  </h2>
                  {mode === MODE.JOB_SPECIFIC ? (
                    <JobDescriptionInput value={jdText} onChange={setJdText} />
                  ) : (
                    <div className="flex items-start">
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center w-full max-w-xs">
                        <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4">
                          <Sparkles className="w-7 h-7 text-violet-600" />
                        </div>
                        <p className="font-bold text-gray-900 mb-2">
                          No JD Required
                        </p>
                        <p className="text-sm text-gray-400 leading-relaxed">
                          General mode applies universal best-practices — action
                          verbs, quantified bullets, tight formatting —
                          regardless of role.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Motion.div>
          )}

          {/* ── REVIEW ────────────────────────────────────────────────────── */}
          {stage === STAGE.REVIEW && (
            <ReviewStage
              key="review"
              editor={editor}
              mode={mode}
              canProceed={canProceed}
              onProceed={handleProceed}
              onBack={handleReset}
              selectedTemplate={selectedTemplate}
              setShowTemplateModal={setShowTemplateModal}
              pageZoom={pageZoom}
              setPageZoom={setPageZoom}
              parseConfidence={parseConfidence}
            />
          )}

          {/* ── OPTIMIZING ────────────────────────────────────────────────── */}
          {stage === STAGE.OPTIMIZING && (
            <Motion.div
              key="optimizing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <OptimizingScreen mode={mode} />
            </Motion.div>
          )}

          {/* ── RESULTS ───────────────────────────────────────────────────── */}
          {stage === STAGE.RESULTS && optimizedResume && (
            <Motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <ResultsToolbar
                resumeName={editor.resumeData?.contact?.name}
                changedCount={changedCount}
                keywordsCount={keywords.length}
                scoreDelta={scoreDelta}
                showEditForm={showEditForm}
                onToggleEdit={() => setShowEditForm((e) => !e)}
                onTemplate={() => setShowTemplateModal(true)}
                onSave={handleSave}
                onPrint={handlePrint}
                onExportPdf={handleExportPdf}
                onNew={handleReset}
                saving={saving}
                isSaved={!!savedResumeId}
              />
              {/* Save error */}
              <AnimatePresence>
                {saveError && (
                  <Motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3"
                  >
                    {saveError}
                  </Motion.div>
                )}
              </AnimatePresence>
              {/* Keywords */}
              {keywords.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <Tag className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">
                        Keywords Woven In
                      </h3>
                      <p className="text-xs text-gray-400">
                        {keywords.length} terms from the job description
                      </p>
                    </div>
                  </div>
                  <KeywordBadges keywords={keywords} />
                </div>
              )}

              {(beforeATS || afterATS) && (
                <ScoreComparison
                  beforeScore={beforeATS}
                  afterScore={afterATS}
                />
              )}

              {/* Diff */}
              {diffSections.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-black text-gray-900 text-lg">
                      Before / After Diff
                    </h2>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                      {changedCount} change{changedCount !== 1 ? "s" : ""} ·
                      click Revert to undo any
                    </span>
                  </div>
                  {diffSections.map((section, i) => (
                    <DiffCard
                      key={section.key}
                      section={section}
                      index={i}
                      onRevert={handleRevert}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                  <Sparkles className="w-12 h-12 text-green-400 mx-auto mb-3" />
                  <p className="font-bold text-gray-700 text-lg">
                    Resume Already Strong
                  </p>
                  <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                    No significant content changes were needed. Your resume is
                    already well-optimised.
                  </p>
                </div>
              )}

              {/* Edit form (results stage) */}
              <AnimatePresence>
                {showEditForm && (
                  <Motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white rounded-2xl border border-violet-200 shadow-sm overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-violet-100 bg-violet-50/60 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        Edit Optimised Resume
                        <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-semibold border border-amber-200">
                          Revert buttons available on changed sections
                        </span>
                      </h3>
                      <button
                        onClick={() => setShowEditForm(false)}
                        className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
                      >
                        Close
                      </button>
                    </div>
                    <div className="p-6">
                      <ResumeEditForm
                        resumeData={editor.resumeData}
                        expandedSections={editor.expandedSections}
                        toggleSection={editor.toggleSection}
                        handlers={{
                          updateField: editor.updateField,
                          updateArrayItem: editor.updateArrayItem,
                          updateNestedArray: editor.updateNestedArray,
                          updateNestedObject: editor.updateNestedObject,
                          addToArray: editor.addToArray,
                          removeFromArray: editor.removeFromArray,
                          addToNestedArray: editor.addToNestedArray,
                          removeFromNestedArray: editor.removeFromNestedArray,
                        }}
                        optimizationMode
                        changeMap={changeMap}
                        originalResume={submittedResume}
                        onRevertField={(path, value) =>
                          editor.updateField(path, value)
                        }
                      />
                    </div>
                  </Motion.div>
                )}
              </AnimatePresence>

              {/* Preview */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
                  <h3 className="font-bold text-gray-900">Resume Preview</h3>
                  <span className="text-xs text-gray-400">
                    Green highlights = optimised content
                  </span>
                </div>
                <div className="p-4 relative">
                  <ResumePreview
                    resumeData={editor.resumeData}
                    selectedTemplate={selectedTemplate}
                    onChangeTemplate={() => setShowTemplateModal(true)}
                    pageZoom={pageZoom}
                    onZoomChange={setPageZoom}
                    printRef={resumeRef}
                    onPrint={handlePrint}
                    onExport={handleExportPdf}
                    isEditor={true}
                    isEditModal={true}
                  />
                </div>
              </div>

              {/* Bottom CTA */}
              <Motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-3"
              >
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
                  onClick={() => router.push("/tools/interview-prep")}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" /> Prep for Interview
                </button>
              </Motion.div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>

      <TemplateSelectorModal
        isOpen={showTemplateModal}
        selectedTemplate={selectedTemplate}
        onSelectTemplate={setSelectedTemplate}
        onClose={() => setShowTemplateModal(false)}
        size="lg"
      />
    </div>
  );
}
