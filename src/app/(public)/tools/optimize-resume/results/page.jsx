"use client";

// =============================================================================
// results/page.jsx  — Page 4: Optimisation Results
//
// FIX: Replaced confusing "Re-score / why scores differ" panel with a single
// "Open in ATS Scorer" button. Clicking it writes the optimized resume JSON
// + cached parsedJD to sessionStorage under "ats_handoff", then navigates to
// the ATS Scorer tool. That page reads the handoff on mount, skips PDF
// re-parsing entirely, and scores the exact same structured data — so the
// score shown there will always match the "After" score shown here.
// =============================================================================

import { useEffect, useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { useReactToPrint } from "react-to-print";
import {
  Mail,
  CheckCircle2,
  FileText,
  AlertCircle,
  Tag,
  History,
  BarChart3,
  ArrowRight,
} from "lucide-react";

import { useResumeEditor } from "@/app/(public)/tools/resume-parser/_shared/hooks/useResumeEditor";
import ResumeEditForm from "@/app/(public)/tools/resume-parser/_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";
import TemplateSelectorModal from "@/app/(public)/tools/resume-parser/_shared/components/templateSelectorModal";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import { useSaveResume } from "@/app/(public)/tools/resume-parser/_shared/hooks/useSaveResume";
import { exportResumePdf } from "@/app/(public)/tools/resume-parser/_shared/utils/exportResumePdf";

import { useOptimizeStore } from "../_hooks/useOptimizeStore";
import ResultsToolbar from "../_components/ResultsToolbar";
import ScoreComparison from "../_components/ScoreComparison";
import DiffCard from "../_components/DiffCard";
import { KeywordBadges } from "../_components/ui-bits";
import { buildDiffSections } from "../_components/constants";
import { StepIndicator } from "../setup/page";

// Key must match the one read by the ATS scorer page
const HANDOFF_KEY = "ats_handoff";

export default function ResultsPage() {
  const router = useRouter();
  const resumeRef = useRef(null);

  const {
    optimizedResume,
    submittedResume,
    changeMap,
    keywords,
    diffSections,
    setDiffSections,
    beforeATS,
    afterATS,
    parsedJDCache,
    selectedTemplate,
    setSelectedTemplate,
    savedResumeId,
    setSavedResumeId,
    resetAll,
  } = useOptimizeStore();

  const editor = useResumeEditor();
  const [showEditForm, setShowEditForm] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pageZoom, setPageZoom] = useState(0.65);
  const [saveError, setSaveError] = useState("");

  const { saveResume, updateResume, saving, AuthGate } = useSaveResume();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!optimizedResume) {
      router.replace("/tools/optimize-resume");
      return;
    }
    editor.loadFromParsed(optimizedResume);
    if (!selectedTemplate) setSelectedTemplate(DEFAULT_TEMPLATE_ID);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: `${editor.resumeData?.contact?.name || "Optimised_Resume"}_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `@page { size: letter; margin: 0; } @media print { body { -webkit-print-color-adjust: exact; } }`,
  });

  // ── Open in ATS Scorer ─────────────────────────────────────────────────────
  // Writes the current optimized resume + cached parsedJD to sessionStorage,
  // then navigates to the ATS Scorer. That page reads the handoff on mount and
  // scores the exact same structured JSON — no re-parsing, scores will match.
  const handleOpenInATSScorer = useCallback(() => {
    try {
      sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify({
          resumeData: editor.resumeData,
          parsedJD: parsedJDCache ?? null,
        }),
      );
    } catch {
      /* sessionStorage unavailable — navigate anyway */
    }
    router.push("/tools/resume-quality-and-ats-score");
  }, [editor.resumeData, parsedJDCache, router]);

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
      setDiffSections(diffSections.filter((s) => s.key !== section.key));
    },
    [editor, submittedResume, diffSections, setDiffSections],
  );

  const handleSave = useCallback(async () => {
    setSaveError("");
    try {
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
    } catch (err) {
      setSaveError(err.message || "Save failed.");
    }
  }, [savedResumeId, editor.resumeData, selectedTemplate, saveResume, updateResume, setSavedResumeId]);

  const [exporting, setExporting] = useState(false);

  const handleExportPdf = useCallback(async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const name = editor.resumeData?.contact?.name || "Optimised_Resume";
      await exportResumePdf([{
        id: savedResumeId || "optimised",
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        fileName: `${name}_Optimised`,
      }]);
    } finally {
      setExporting(false);
    }
  }, [exporting, editor.resumeData, selectedTemplate, savedResumeId]);

  const handleNew = useCallback(() => {
    resetAll();
    router.push("/tools/optimize-resume");
  }, [resetAll, router]);

  if (!mounted) return null;
  if (!optimizedResume) return null;

  const changedCount = diffSections.length;
  const scoreDelta =
    beforeATS && afterATS ? afterATS.overall_score - beforeATS.overall_score : null;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <style>{PRINT_STYLES}</style>
      <AuthGate />

      <div className="border-b border-gray-100 bg-white px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="font-black text-gray-900 text-lg">Resume Optimizer</h1>
          <button
            onClick={() => router.push("/tools/optimize-resume/saved")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-white/60 border border-gray-200 transition-all self-start md:self-auto"
          >
            <History className="w-4 h-4" />
            Saved Resumes
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <StepIndicator current={4} />

        <ResultsToolbar
          resumeName={editor.resumeData?.contact?.name}
          changedCount={changedCount}
          keywordsCount={keywords.length}
          scoreDelta={scoreDelta}
          showEditForm={showEditForm}
          onToggleEdit={() => {
            setShowEditForm((e) => !e);
            setTimeout(() => {
              document.getElementById("resume-edit-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 50);
          }}
          onTemplate={() => setShowTemplateModal(true)}
          onSave={handleSave}
          onPrint={handlePrint}
          onExportPdf={handleExportPdf}
          onNew={handleNew}
          saving={saving}
          exporting={exporting}
          isSaved={!!savedResumeId}
        />

        <AnimatePresence>
          {saveError && (
            <Motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {saveError}
            </Motion.div>
          )}
        </AnimatePresence>

        {keywords.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Tag className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Keywords Woven In</h3>
                <p className="text-xs text-gray-400">{keywords.length} terms from the job description</p>
              </div>
            </div>
            <KeywordBadges keywords={keywords} />
          </div>
        )}

        {/* ATS Comparison + single clean CTA to open in ATS Scorer */}
        {(beforeATS || afterATS) && (
          <div className="space-y-3">
            <ScoreComparison beforeScore={beforeATS} afterScore={afterATS} />

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2.5 flex-1">
                <BarChart3 className="w-4 h-4 text-violet-500 shrink-0" />
                <p className="text-sm text-gray-600">
                  Want the full 7-dimension breakdown of your optimized resume?
                </p>
              </div>
              <button
                onClick={handleOpenInATSScorer}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-violet-200 text-violet-700 text-sm font-bold hover:bg-violet-50 transition-all shrink-0"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Open in ATS Scorer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {diffSections.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="font-black text-gray-900 text-lg">Before / After Diff</h2>
              <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                {changedCount} change{changedCount !== 1 ? "s" : ""} · click Revert to undo any
              </span>
            </div>
            {diffSections.map((section, i) => (
              <DiffCard key={section.key} section={section} index={i} onRevert={handleRevert} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="font-bold text-gray-700 text-lg">Resume Already Strong</p>
            <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
              No significant content changes were needed. Your resume is already well-optimised.
            </p>
          </div>
        )}

        <div className={`grid gap-4 ${showEditForm ? "grid-cols-1 lg:grid-cols-[45%_55%]" : "grid-cols-1"}`}>
          <AnimatePresence>
            {showEditForm && (
              <Motion.div
                initial={{ opacity: 0, y: 16 }}
                key="edit-form"
                id="resume-edit-form"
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
                  <button onClick={() => setShowEditForm(false)} className="text-xs text-gray-400 hover:text-gray-600 font-semibold">
                    Close
                  </button>
                </div>
                <div className="p-6">
                  <ResumeEditForm
                    resumeData={editor.resumeData}
                    expandedSections={editor.expandedSections}
                    toggleSection={editor.toggleSection}
                    sectionOrder={editor.sectionOrder}
                    reorderSections={editor.reorderSections}
                    handlers={{
                      updateField: editor.updateField,
                      updateArrayItem: editor.updateArrayItem,
                      updateNestedArray: editor.updateNestedArray,
                      updateNestedObject: editor.updateNestedObject,
                      addToArray: editor.addToArray,
                      removeFromArray: editor.removeFromArray,
                      addToNestedArray: editor.addToNestedArray,
                      removeFromNestedArray: editor.removeFromNestedArray,
                      reorderArray: editor.reorderArray,
                    }}
                    optimizationMode
                    changeMap={changeMap}
                    originalResume={submittedResume}
                    onRevertField={(path, value) => editor.updateField(path, value)}
                  />
                </div>
              </Motion.div>
            )}
          </AnimatePresence>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
              <h3 className="font-bold text-gray-900">Resume Preview</h3>
            </div>
            <div className="p-4">
              <ResumePreview
                resumeData={editor.resumeData}
                selectedTemplate={selectedTemplate ?? DEFAULT_TEMPLATE_ID}
                onChangeTemplate={() => setShowTemplateModal(true)}
                pageZoom={pageZoom}
                onZoomChange={setPageZoom}
                printRef={resumeRef}
                onPrint={handlePrint}
                onExport={handleExportPdf}
                isEditor
                isEditModal
                sectionOrder={editor.sectionOrder}
              />
            </div>
          </div>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button
            onClick={() => router.push("/tools/cover-letter")}
            className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all"
            style={{ background: "#111827" }}
          >
            <Mail className="w-4 h-4" /> Generate Cover Letter
          </button>
          <button
            onClick={() => router.push("/tools/interview-prep")}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" /> Prep for Interview
          </button>
        </Motion.div>
      </div>

      <TemplateSelectorModal
        isOpen={showTemplateModal}
        selectedTemplate={selectedTemplate ?? DEFAULT_TEMPLATE_ID}
        onSelectTemplate={setSelectedTemplate}
        onClose={() => setShowTemplateModal(false)}
        size="lg"
      />
    </div>
  );
}
