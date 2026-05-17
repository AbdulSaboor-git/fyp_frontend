// app/(public)/tools/resume-builder/editor/page.js  ← EDITOR ROUTE
// Path: /resume-builder/editor
//
// Responsibilities:
//   • On first mount, hydrate editor state from localStorage ("ResumeBuilder-draft").
//     If no draft exists (direct URL visit), redirect back to /resume-builder/setup.
//   • Auto-save every state change back to localStorage (debounced 500 ms).
//   • Render the two-column edit form + live preview.

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useReactToPrint } from "react-to-print";
import { AnimatePresence } from "framer-motion";

import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import { toast } from "react-toastify";
import { exportResumePdf } from "@/app/(public)/tools/resume-parser/_shared/utils/exportResumePdf";

import { useResumeEditor } from "@/app/(public)/tools/resume-parser/_shared/hooks/useResumeEditor";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import ResumeEditForm from "@/app/(public)/tools/resume-parser/_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";
import TemplateSelectorModal from "@/app/(public)/tools/resume-parser/_shared/components/templateSelectorModal";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { useSaveResume } from "../../resume-parser/_shared/hooks/useSaveResume";

import {
  readResumeBuilderDraft,
  writeResumeBuilderDraft,
  clearResumeBuilderDraft,
  useResumeBuilderStorage,
} from "../_hooks/useResumeBuilderStorage";

export default function ResumeBuilderEditorPage() {
  const router = useRouter();
  const { gateBlocked, checkGate, closeGate } = useToolGate("resume-builder");

  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showPreview, setShowPreview] = useState(true);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [pageZoom, setPageZoom] = useState(0.7);
  const [hydrated, setHydrated] = useState(false); // prevent flash before draft loads
  const resumeRef = useRef(null);
  const [savedResumeId, setSavedResumeId] = useState(null);

  const editor = useResumeEditor();
  const {
    saveResume,
    updateResume,
    saving,
    AuthGate,
    error: saveError,
  } = useSaveResume();

  // ─── Hydrate from localStorage on first mount ─────────────────────────────
  useEffect(() => {
    const draft = readResumeBuilderDraft();

    if (!draft) {
      // Nothing persisted — send user back to setup so they don't land on an
      // empty editor with no context.
      router.replace("/tools/resume-builder");
      return;
    }

    if (draft.templateId) setSelectedTemplate(draft.templateId);

    // loadFromParsed handles both "freshly parsed" and "previously saved" shapes.
    if (draft.resumeData) editor.loadFromParsed(draft.resumeData);

    // Restore custom section order if present.
    if (draft.sectionOrder && draft.sectionOrder.length > 0) {
      editor.setSectionOrderDirect(draft.sectionOrder);
    }

    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — run once on mount

  // ─── Auto-save draft on every change ──────────────────────────────────────
  useResumeBuilderStorage({
    resumeData: editor.resumeData,
    templateId: selectedTemplate,
    sectionOrder: editor.sectionOrder,
  });

  // ─── Save to backend ──────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!editor.resumeData.contact.name) {
      toast.error("Please enter a name in the Contact section before saving.");
      return;
    }
    if (savedResumeId) {
      await updateResume(savedResumeId, {
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        sectionOrder: editor.sectionOrder,
      });
    } else {
      const result = await saveResume({
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        source: "built",
        sectionOrder: editor.sectionOrder,
      });
      if (result?.id) setSavedResumeId(result.id);
    }
  }, [
    savedResumeId,
    editor.resumeData,
    editor.sectionOrder,
    selectedTemplate,
    saveResume,
    updateResume,
  ]);

  // ─── Print ────────────────────────────────────────────────────────────────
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

  // ─── PDF export ───────────────────────────────────────────────────────────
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

  // ─── Reset — clears draft and returns to setup ────────────────────────────
  const handleReset = () => {
    clearResumeBuilderDraft();
    editor.resetToDefault();
    router.push("/tools/resume-builder");
  };

  // Don't render until we've attempted to hydrate (avoids layout flash).
  if (!hydrated) return null;

  return (
    <>
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Builder" onClose={closeGate} />
        )}
      </AnimatePresence>

      {/* {AuthGate} */}

      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 pb-8">
        <div className="p-4 sm:p-6 lg:p-8 pb-2 sm:pb-4 lg:pb-14">
          <div className="max-w-7xl mx-auto relative">
            {/* Top bar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
              <AutoBreadcrumb />
            </div>

            {/* Template selector modal */}
            <TemplateSelectorModal
              isOpen={showTemplateSelector}
              onClose={() => setShowTemplateSelector(false)}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={(id) => {
                setSelectedTemplate(id);
                // Immediately persist the template change.
                writeResumeBuilderDraft({
                  resumeData: editor.resumeData,
                  templateId: id,
                  sectionOrder: editor.sectionOrder,
                });
              }}
              size="lg"
            />

            {/* Two-column editor grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-10 lg:gap-4">
              {/* Left — edit form */}
              <div id="resume-edit-form">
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
              </div>

              {/* Right — live preview */}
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
                  onReset={handleReset}
                  isEditor={false}
                  onSave={handleSave}
                  saving={saving}
                  isSaved={!!savedResumeId}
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
    </>
  );
}
