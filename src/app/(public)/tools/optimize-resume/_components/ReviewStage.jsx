"use client";

// =============================================================================
// ReviewStage.jsx — Step 2: Review & edit parsed resume before optimizing
//
// Layout: header strip → [edit form (toggle)] | [live preview]
// The user sees their parsed resume, can edit any field, choose a template,
// then click "Proceed to Optimise" to lock in the "before" snapshot.
// =============================================================================

import { useState, useRef } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Pencil,
  ArrowRight,
  RotateCcw,
  LayoutTemplate,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  Zap,
} from "lucide-react";
import { useReactToPrint } from "react-to-print";
import ResumeEditForm from "@/app/(public)/tools/resume-parser/_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";
import { ConfidenceBadge } from "@/app/(public)/tools/resume-parser/_shared/components/ResumeImportDropzone";
import { MODE } from "./constants";

export default function ReviewStage({
  editor,
  mode,
  canProceed,
  onProceed,
  onBack,
  selectedTemplate,
  setShowTemplateModal,
  pageZoom,
  setPageZoom,
  parseConfidence,
  isProceedLoading = false,
}) {
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${editor.resumeData?.contact?.name || "Resume"}_Review`,
    pageStyle: `@page { size: letter; margin: 0; } @media print { body { -webkit-print-color-adjust: exact; } }`,
  });

  const name = editor.resumeData?.contact?.name;

  return (
    <Motion.div
      key="review"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <style>{PRINT_STYLES}</style>

      {/* ── Header bar ────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Identity */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-black text-gray-900 text-base truncate">
                  {name ? `${name}'s Resume` : "Resume Parsed"}
                </h2>
                <ConfidenceBadge score={parseConfidence} />
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Review and edit before optimising — changes here set the
                "before" baseline
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile preview toggle */}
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
              onClick={() => setShowEditForm((e) => !e)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
                showEditForm
                  ? "bg-violet-600 text-white border-violet-600"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              {showEditForm ? "Done Editing" : "Edit Fields"}
            </button>

            {/* Back */}
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Change Resume
            </button>
          </div>
        </div>

        {/* Proceed CTA */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-700">
              Ready to optimise?
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {mode === MODE.JOB_SPECIFIC
                ? "This resume + your job description will be used as the optimisation input."
                : "This resume will be optimised using best-practice rewrites — no JD needed."}
            </p>
          </div>
          <button
            onClick={onProceed}
            disabled={!canProceed || isProceedLoading}
            className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-white text-sm font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:-translate-y-0.5 overflow-hidden shrink-0"
            style={{
              background: canProceed
                ? "linear-gradient(135deg, #6366f1, #7c3aed)"
                : "#d1d5db",
            }}
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.08] transition-opacity" />
            {isProceedLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Preparing…
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" /> Proceed to Optimise{" "}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Edit form + preview ────────────────────────────────────────────── */}
      <div
        className={`grid gap-4 ${showEditForm ? "grid-cols-1 lg:grid-cols-[45%_55%]" : "grid-cols-1"}`}
      >
        <AnimatePresence>
          {showEditForm && (
            <Motion.div
              key="review-edit-form"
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
            onChangeTemplate={() => setShowTemplateModal(true)}
            pageZoom={pageZoom}
            onZoomChange={setPageZoom}
            printRef={printRef}
            onPrint={handlePrint}
            isEditor={true}
            isEditModal={true}
            sectionOrder={editor.sectionOrder}
          />
        )}
      </div>
    </Motion.div>
  );
}
