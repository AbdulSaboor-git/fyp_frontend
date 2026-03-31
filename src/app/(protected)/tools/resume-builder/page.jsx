"use client";

// =============================================================================
// /optimize-resume/page.jsx — Resume Builder (refactored)
//
// Behavior: 100% identical to original. Structure: ~200 lines vs ~2000.
// All state logic → useResumeEditor
// Form UI        → ResumeEditForm
// Preview panel  → ResumePreview
// Templates      → shared constants/templates.js
// Schema/defaults→ shared constants/schema.js
// Dev fixtures   → __dev__/fixtures/resumeFixtures.js (env-gated)
// =============================================================================

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useReactToPrint } from "react-to-print";
import { Eye, FileText, RefreshCw, PenLine } from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";

import Header from "@/components/layout/header";
import {
  BackButton,
  Divider,
  PathTrack,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/components";
import { getUserProfileFromLocalStorage } from "@/lib/auth";
import { exportResumePdf } from "@/app/(protected)/tools/resume-parser/_shared/utils/exportResumePdf";

// Shared layer
import { useResumeEditor } from "@/app/(protected)/tools/resume-parser/_shared/hooks/useResumeEditor";
import {
  TEMPLATES,
  DEFAULT_TEMPLATE_ID,
} from "@/resume_templates/hooks/templateRegistry";
import { createDefaultResumeData } from "@/app/(protected)/tools/resume-parser/_shared/constants/schema";
import ResumeEditForm from "@/app/(protected)/tools/resume-parser/_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "@/app/(protected)/tools/resume-parser/_shared/components/ResumePreview";
import TemplateSelectorModal from "@/app/(protected)/tools/resume-parser/_shared/components/templateSelectorModal";

// Dev fixtures (null in production)
import { getDevResumeData } from "@/__dev__/fixtures/resumeFixtures";
import ResumeImportDropzone from "../resume-parser/_shared/components/ResumeImportDropzone";
import ImportResume from "./components/import_resume";

const PAGE_STATE = { SETUP: "setup", RESULTS: "results" };

export default function ResumeBuilderPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showPreview, setShowPreview] = useState(true);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [showImportModal, setShowImportModal] = useState(true);
  const [pageZoom, setPageZoom] = useState(0.7);
  const resumeRef = useRef(null);
  const [pageState, setPageState] = useState(PAGE_STATE.SETUP);

  // Resume editor state — seeded with dev fixture if env flag is set
  const editor = useResumeEditor();

  useEffect(() => {
    getUserProfileFromLocalStorage().then((profile) => {
      if (profile) setUser(profile);
    });
  }, []);

  // Print handler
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

  const handleResumeImport = (parsedData) => {
    editor.loadFromParsed(parsedData);
    setPageState(PAGE_STATE.RESULTS);
    scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBuildManually = () => {
    editor.resetToDefault();
    setPageState(PAGE_STATE.RESULTS);
    scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExport = () =>
    exportResumePdf([
      {
        id: editor.resumeData.resume_id,
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        fileName: `${editor.resumeData.contact.name || "resume"}_${new Date().toISOString().split("T")[0]}.pdf`,
      },
    ]);

  const path = [
    { label: "Home", onClick: () => router.push("/") },
    { label: "Tools", onClick: () => router.push("/tools") },
    {
      label: "Resume Builder",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <Header user={user} />

      <div className="p-4 sm:p-6 lg:p-8 pb-2 sm:pb-4 lg:pb-14">
        <div className="max-w-7xl mx-auto relative">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            {/* <BackButton
              className="min-w-fit"
              // returnTo=""
              onClick={() => router.back()}
            /> */}
            <PathTrack path={path} />
            {/* {pageState === PAGE_STATE.RESULTS && (
              <div className="flex flex-wrap items-center gap-3 justify-end w-full">
                <SecondaryButton
                  onClick={() => setShowPreview(!showPreview)}
                  className="lg:hidden max-w-fit inline-flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </SecondaryButton>
                <SecondaryButton
                  onClick={editor.resetToDefault}
                  className="max-w-fit inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset Data
                </SecondaryButton>
                <PrimaryButton
                  icon={<FileText className="w-4 h-4" />}
                  onClick={() => setShowTemplateSelector(true)}
                  className="max-w-fit"
                >
                  Change Template
                </PrimaryButton>
              </div>
            )} */}
          </div>

          {/* Template selector modal */}
          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            templates={TEMPLATES}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={setSelectedTemplate}
            size="lg"
          />
          {pageState === PAGE_STATE.SETUP && (
            <ImportResume
              handleResumeImport={handleResumeImport}
              handleBuildManually={handleBuildManually}
              selectedTemplate={selectedTemplate}
              setSelectedTemplate={setSelectedTemplate}
              setShowTemplateSelector={setShowTemplateSelector}
            />
          )}

          {/* Main grid */}
          {pageState === PAGE_STATE.RESULTS && (
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-10 lg:gap-4">
              {/* Left — edit form */}
              <div>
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
                />
              </div>

              {/* Right — preview */}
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
                  onReset={editor.resetToDefault}
                />
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx global>
        {PRINT_STYLES}
      </style>
    </div>
  );
}
