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
import TemplateSelectorModal from "@/app/(protected)/tools/resume-parser/_shared/components/TemplateSelectorModal";

// Local (builder-only) components
import ResumeImportModal from "./components/ResumeImportModal";

// Dev fixtures (null in production)
import { getDevResumeData } from "@/__dev__/fixtures/resumeFixtures";
import ResumeImportDropzone from "../resume-parser/_shared/components/ResumeImportDropzone";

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
      {/* Import modal — shown on page load */}
      {/* {showImportModal && (
        <ResumeImportModal
          onImport={handleResumeImport}
          onBuildManually={() => {
            editor.resetToDefault();
            setShowImportModal(false);
          }}
        />
      )} */}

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
            {pageState === PAGE_STATE.RESULTS && (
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
            )}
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
            <Motion.div
              key="setup"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold">
                        Single Resume Parser
                      </h1>
                      <p className="text-purple-200 text-sm">
                        Upload a resume to parse and format it
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <ResumeImportDropzone
                    label="Upload Resume"
                    onParsed={handleResumeImport}
                    onError={(msg) => console.warn("Parse error:", msg)}
                  />
                  <div className="space-y-3">
                    <Divider text="or" />
                    <div className="text-sm font-semibold text-gray-700">
                      Build from scratch
                    </div>
                    <button
                      onClick={() => {
                        handleBuildManually();
                      }}
                      className="w-full py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold hover:border-purple-300 hover:bg-purple-50/50 hover:text-purple-700 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2"
                    >
                      <PenLine className="w-4 h-4" />
                      Start with blank form
                    </button>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      Select Template
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {TEMPLATES.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedTemplate(t.id)}
                          className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-left transition-all ${
                            selectedTemplate === t.id
                              ? "border-purple-500 bg-purple-50"
                              : "border-gray-200 hover:border-purple-300"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {t.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {t.description}
                            </p>
                          </div>
                          {selectedTemplate === t.id && (
                            <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center shrink-0">
                              <svg
                                className="w-3 h-3 text-white"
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
                          )}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setShowTemplateSelector(true)}
                      className="mt-2 text-xs text-purple-600 font-medium hover:underline"
                    >
                      Preview templates →
                    </button>
                  </div>
                </div>
              </div>
            </Motion.div>
          )}

          {/* Main grid */}
          {pageState === PAGE_STATE.RESULTS && (
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-4">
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
