// app/(public)/tools/resume-builder/page.js  ← SETUP ROUTE
// Path: /resume-builder
//
// Responsibilities:
//   • Show the ImportAndParseResume UI (upload or build-manually)
//   • Let the user pick a template
//   • On success, persist the initial state to localStorage then redirect
//     to /resume-builder/editor

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";

import { useToolGate } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import ToolUsageBadge from "@/components/ToolUsageBadge";

import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import TemplateSelectorModal from "@/app/(public)/tools/resume-parser/_shared/components/templateSelectorModal";
import { PRINT_STYLES } from "@/app/(public)/tools/resume-parser/_shared/components/ResumePreview";

import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import {
  writeResumeBuilderDraft,
  clearResumeBuilderDraft,
} from "./_hooks/useResumeBuilderStorage";

// useResumeEditor is still needed here so we can call resetToDefault() and
// get the correct default sectionOrder before navigating.
import { useResumeEditor } from "@/app/(public)/tools/resume-parser/_shared/hooks/useResumeEditor";
import { History } from "lucide-react";

export default function ResumeBuilderSetupPage() {
  const router = useRouter();
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } = useToolGate("resume-builder");

  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);

  // We use the editor only to obtain a properly-shaped initial state.
  const editor = useResumeEditor();

  /** Called after the user uploads + parses a resume. */
  const handleResumeImport = (parsedData) => {
    if (!checkGate()) return;

    // Load into editor so sectionOrder is derived correctly, then snapshot.
    editor.loadFromParsed(parsedData);

    writeResumeBuilderDraft({
      resumeData: parsedData, // raw parsed shape — editor normalises on mount
      templateId: selectedTemplate,
      sectionOrder: editor.sectionOrder, // will be recalculated in editor anyway
    });

    router.push("/tools/resume-builder/editor");
  };

  /** Called when the user chooses "Build from scratch". */
  const handleBuildManually = () => {
    if (!checkGate()) return;

    // Reset to defaults so the editor starts clean.
    editor.resetToDefault();

    writeResumeBuilderDraft({
      resumeData: editor.resumeData,
      templateId: selectedTemplate,
      sectionOrder: editor.sectionOrder,
    });

    router.push("/tools/resume-builder/editor");
  };

  return (
    <>
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Builder" onClose={closeGate} />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#fafafa] pb-8">
        <div className="p-4 sm:p-6 lg:p-8 pb-2 sm:pb-4 lg:pb-14">
          <div className="max-w-7xl mx-auto relative">
            {/* Breadcrumb */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <AutoBreadcrumb />

              <div className="flex items-center gap-3 self-start md:self-auto">
                <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
                <button
                  onClick={() => router.push("/tools/resume-builder/saved")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-white/60 border border-gray-200 transition-all self-start md:self-auto"
              >
                <History className="w-4 h-4" />
                Saved Resumes
                </button>
              </div>
            </div>

            {/* Template selector modal */}
            <TemplateSelectorModal
              isOpen={showTemplateSelector}
              onClose={() => setShowTemplateSelector(false)}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={setSelectedTemplate}
              size="lg"
            />

            {/* Main setup UI */}
            <ImportAndParseResume
              handleResumeImport={handleResumeImport}
              handleBuildManually={handleBuildManually}
              selectedTemplate={selectedTemplate}
              setSelectedTemplate={setSelectedTemplate}
              setShowTemplateSelector={setShowTemplateSelector}
              allowStartWithBlank={true}
              allowTemplateSelection={true}
              title="Resume Builder"
              subtitle="Upload a resume to start building yours"
            />
          </div>
        </div>

        <style jsx global>
          {PRINT_STYLES}
        </style>
      </div>
    </>
  );
}
