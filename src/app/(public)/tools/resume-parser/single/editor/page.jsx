"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useReactToPrint } from "react-to-print";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Pencil,
  RotateCcw,
  Eye,
  EyeOff,
  BookmarkCheck,
  History,
  AlertTriangle,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { useResumeEditor } from "../../_shared/hooks/useResumeEditor";
import { useSaveResume } from "../../_shared/hooks/useSaveResume";
import { useResumeParserDraft } from "../../_shared/hooks/useResumeParserDraft";
import { exportResumePdf } from "../../_shared/utils/exportResumePdf";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import { ConfidenceBadge } from "../../_shared/components/ResumeImportDropzone";
import ResumeEditForm from "../../_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "../../_shared/components/ResumePreview";
import TemplateSelectorModal from "../../_shared/components/templateSelectorModal";
import LoadingPage from "@/app/loading";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";

// ─── No-draft guard ────────────────────────────────────────────────────────────
// Shown when the user lands on /editor directly with no draft and no ?id=
function NoDraftFallback({ onGoSetup }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center px-4"
    >
      <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center">
        <AlertTriangle className="w-6 h-6 text-amber-500" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-1">
          No resume to edit
        </h2>
        <p className="text-sm text-gray-500 max-w-xs">
          There's no draft or saved resume loaded. Head back to parse or upload
          one first.
        </p>
      </div>
      <button
        onClick={onGoSetup}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all"
      >
        ← Back to Setup
      </button>
    </Motion.div>
  );
}

// ─── Sync status pill ─────────────────────────────────────────────────────────
function SyncPill({ synced }) {
  if (synced === null) return null;
  return (
    <AnimatePresence mode="wait">
      <Motion.span
        key={synced ? "synced" : "unsynced"}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
          synced
            ? "text-emerald-700 bg-emerald-50 border-emerald-200"
            : "text-amber-700 bg-amber-50 border-amber-200"
        }`}
      >
        {synced ? (
          <>
            <BookmarkCheck className="w-3 h-3" /> Saved to DB
          </>
        ) : (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Draft
          </>
        )}
      </Motion.span>
    </AnimatePresence>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function ResumeParserEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeRef = useRef(null);

  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [confidence, setConfidence] = useState(null);
  const [pageZoom, setPageZoom] = useState(0.7);
  const [savedResumeId, setSavedResumeId] = useState(null);
  const [synced, setSynced] = useState(null); // null | true | false
  const [loading, setLoading] = useState(true);
  const [hasDraftData, setHasDraftData] = useState(false);
  const [isEditor, setIsEditor] = useState(false);

  const editor = useResumeEditor();
  const {
    saveResume,
    updateResume,
    saving,
    error: saveError,
    AuthGate,
    dbStorage,
  } = useSaveResume();

  const { loadDraft, saveDraft, markSynced, clearDraft, updateDraftTemplate } =
    useResumeParserDraft();

  // ── Bootstrap: ?id= (history load) takes priority over draft ──────────────
  useEffect(() => {
    const historyId = searchParams.get("id");
    const historyTemplate = searchParams.get("template");

    if (historyId) {
      // History re-load flow — fetch from DB, overwrite local draft
      setIsEditor(true);
      setShowEditForm(true);
      dbStorage
        .getOne(historyId)
        .then((resume) => {
          if (!resume) {
            setHasDraftData(false);
            return;
          }
          editor.loadFromParsed(resume.data);
          setSelectedTemplate(
            historyTemplate || resume.templateId || DEFAULT_TEMPLATE_ID,
          );
          setSavedResumeId(resume.id);
          setSynced(true);
          setHasDraftData(true);
          // ── Restore drag-reordered section order from DB ──
          if (resume.sectionOrder && resume.sectionOrder.length > 0) {
            editor.setSectionOrderDirect(resume.sectionOrder);
          }
        })
        .finally(() => setLoading(false));
      return;
    }

    // Normal flow — read from localStorage draft
    const draft = loadDraft();
    if (draft?.resumeData) {
      editor.loadFromParsed(draft.resumeData);
      setSelectedTemplate(draft.templateId || DEFAULT_TEMPLATE_ID);
      setConfidence(draft.confidence ?? null);
      setSavedResumeId(draft.savedResumeId ?? null);
      setSynced(draft.synced ?? false);
      setHasDraftData(true);
      // ── Restore drag-reordered section order ──
      if (draft.sectionOrder && draft.sectionOrder.length > 0) {
        editor.setSectionOrderDirect(draft.sectionOrder);
      }
    } else {
      setHasDraftData(false);
    }

    setLoading(false);
  }, []);

  // ── Persist draft on every resumeData or sectionOrder change ─────────────
  // Skip the very first render (loading phase).
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (loading) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveDraft({
      resumeData: editor.resumeData,
      templateId: selectedTemplate,
      confidence,
      savedResumeId,
      sectionOrder: editor.sectionOrder,
    });
    setSynced(false);
  }, [editor.resumeData, editor.sectionOrder]);

  // ── Template changes: immediate draft update ───────────────────────────────
  const handleTemplateChange = useCallback(
    (id) => {
      setSelectedTemplate(id);
      updateDraftTemplate(id);
      setSynced(false);
    },
    [updateDraftTemplate],
  );

  // ── Print ──────────────────────────────────────────────────────────────────
  const handlePrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: `${editor.resumeData.contact.name || "Resume"}_${
      new Date().toISOString().split("T")[0]
    }`,
    pageStyle: `
      @page { size: letter; margin: 0; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
    `,
  });

  // ── Export PDF ─────────────────────────────────────────────────────────────
  const handleExport = () =>
    exportResumePdf([
      {
        id: editor.resumeData.resume_id,
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        sectionOrder: editor.sectionOrder,
        fileName: `${editor.resumeData.contact.name || "resume"}_${
          new Date().toISOString().split("T")[0]
        }.pdf`,
      },
    ]);

  // ── Save to DB ─────────────────────────────────────────────────────────────
  const handleSave = async () => {
    let id = savedResumeId;

    if (id) {
      await updateResume(id, {
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        sectionOrder: editor.sectionOrder,
      });
    } else {
      const result = await saveResume({
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        source: "single",
        sectionOrder: editor.sectionOrder,
      });
      if (result?.id) {
        id = result.id;
        setSavedResumeId(id);
      }
    }

    if (id) {
      markSynced(id);
      setSynced(true);
    }
  };

  // ── Start Over ─────────────────────────────────────────────────────────────
  const handleStartOver = () => {
    clearDraft();
    editor.resetToDefault();
    router.push("/tools/resume-parser/single");
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (loading) return <LoadingPage />;

  if (!hasDraftData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <NoDraftFallback
            onGoSetup={() => router.push("/tools/resume-parser/single")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* <AuthGate /> */}

      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* ── Top bar ── */}
          {!isEditor && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <AutoBreadcrumb />

              <div className="flex items-center gap-2 flex-wrap justify-end">
                {/* Mobile: toggle preview */}
                <button
                  onClick={() => setShowPreview((p) => !p)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
                >
                  {showPreview ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  {showPreview ? "Hide Preview" : "Preview"}
                </button>

                {/* Edit toggle */}
                <button
                  onClick={() => {
                    setShowEditForm((p) => !p);
                    setTimeout(() => {
                      document
                        .getElementById("resume-edit-form")
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                    }, 50);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    showEditForm
                      ? "bg-purple-600 text-white hover:bg-purple-700"
                      : "border-2 border-purple-300 text-purple-700 hover:bg-purple-50"
                  }`}
                >
                  <Pencil className="w-4 h-4" />
                  {showEditForm ? "Done Editing" : "Edit Fields"}
                </button>

                {/* Saved resumes */}
                <button
                  onClick={() => router.push("/tools/resume-parser/saved")}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-200 transition-all"
                >
                  <History className="w-4 h-4" /> Saved Resumes
                </button>

                {/* Start Over */}
                <button
                  onClick={handleStartOver}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start Over
                </button>
              </div>
            </div>
          )}

          {/* ── Save error ── */}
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

          {/* ── Resume header strip ── */}
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <svg
                className="w-4 h-4 text-emerald-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-base font-bold text-gray-800">
                {editor.resumeData.contact.name
                  ? `${editor.resumeData.contact.name}'s Resume`
                  : "Parsed Resume"}
              </h2>
              <ConfidenceBadge score={confidence} />
              <SyncPill synced={synced} />
            </div>
          </div>

          {/* ── Template selector modal ── */}
          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={(id) => {
              handleTemplateChange(id);
              setShowTemplateSelector(false);
            }}
            size="lg"
          />

          {/* ── Main layout ── */}
          <div
            className={`grid gap-4 ${
              showEditForm
                ? "grid-cols-1 lg:grid-cols-[45%_55%]"
                : "grid-cols-1"
            }`}
          >
            <AnimatePresence>
              {showEditForm && (
                <Motion.div
                  key="edit-form"
                  id="resume-edit-form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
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
                  />
                </Motion.div>
              )}
            </AnimatePresence>

            {showPreview && (
              <ResumePreview
                resumeData={editor.resumeData}
                selectedTemplate={selectedTemplate}
                onChangeTemplate={() => setShowTemplateSelector(true)}
                pageZoom={pageZoom}
                onZoomChange={setPageZoom}
                printRef={resumeRef}
                onPrint={handlePrint}
                onExport={handleExport}
                onSave={handleSave}
                saving={saving}
                isSaved={!!savedResumeId}
                isEditor={true}
                sectionOrder={editor.sectionOrder}
              />
            )}
          </div>
        </div>
      </div>

      <style jsx global>
        {PRINT_STYLES}
      </style>
    </div>
  );
}
