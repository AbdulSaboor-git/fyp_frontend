"use client";

// =============================================================================
// review/page.jsx  — Page 2: Review & Edit Parsed Resume
//
// Shows parsed resume in edit form + live preview.
// User can edit any field, choose template, then click "Proceed to Optimise".
// On proceed → saves draft + submitted snapshot to store → navigates to
// /processing which kicks off the API call.
//
// Guards: if no parsedResume in store, redirects back to /setup.
// =============================================================================

import { useEffect, useRef, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import { useResumeEditor } from "@/app/(public)/tools/resume-parser/_shared/hooks/useResumeEditor";
import ResumeEditForm from "@/app/(public)/tools/resume-parser/_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";
import TemplateSelectorModal from "@/app/(public)/tools/resume-parser/_shared/components/templateSelectorModal";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";

import { useOptimizeStore } from "../_hooks/useOptimizeStore";
import ReviewStage from "../_components/ReviewStage";
import { StepIndicator } from "../setup/page";
import { MODE } from "../_components/constants";

export default function ReviewPage() {
  const router = useRouter();
  const {
    parsedResume,
    parseConfidence,
    mode,
    jdText,
    setDraftResume,
    setSubmittedResume,
    selectedTemplate,
    setSelectedTemplate,
    resetAll,
  } = useOptimizeStore();

  const editor = useResumeEditor();

  // Initialise editor from stored parsed resume
  useEffect(() => {
    if (!parsedResume) {
      // No resume in store — redirect back to setup
      router.replace("/tools/optimize-resume");
      return;
    }
    editor.loadFromParsed(parsedResume);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync template default
  useEffect(() => {
    if (!selectedTemplate) setSelectedTemplate(DEFAULT_TEMPLATE_ID);
  }, [selectedTemplate, setSelectedTemplate]);

  // Persist editor changes to store on every change
  useEffect(() => {
    if (editor.resumeData) {
      setDraftResume(editor.resumeData);
    }
  }, [editor.resumeData, setDraftResume]);

  const canProceed = mode === MODE.GENERAL || jdText.trim().length >= 50;

  const handleProceed = useCallback(() => {
    if (!canProceed) return;
    const snapshot = structuredClone(editor.resumeData);
    setSubmittedResume(snapshot);
    setDraftResume(snapshot);
    router.push("/tools/optimize-resume/processing");
  }, [
    canProceed,
    editor.resumeData,
    setSubmittedResume,
    setDraftResume,
    router,
  ]);

  const handleBack = useCallback(() => {
    router.push("/tools/optimize-resume");
    resetAll();
  }, [router]);

  // Template modal state lives locally (no need to persist)
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pageZoom, setPageZoom] = useState(0.65);

  if (!parsedResume) return null; // redirecting

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <style>{PRINT_STYLES}</style>

      {/* Slim header */}
      <div className="border-b border-gray-100 bg-white px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="font-black text-gray-900 text-lg">Resume Optimizer</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <StepIndicator current={2} />

        <ReviewStage
          editor={editor}
          mode={mode}
          canProceed={canProceed}
          onProceed={handleProceed}
          onBack={handleBack}
          selectedTemplate={selectedTemplate ?? DEFAULT_TEMPLATE_ID}
          setShowTemplateModal={setShowTemplateModal}
          pageZoom={pageZoom}
          setPageZoom={setPageZoom}
          parseConfidence={parseConfidence}
        />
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
