"use client";

// =============================================================================
// /tools/resume-parser/single/page.jsx — Single Resume Parser
//
// New in this version:
//   - Save resume (DB for logged-in, localStorage for guests via useSaveResume)
//   - AuthGateModal for guests trying to save
//   - Pre-load from history: ?id=<savedResumeId>&template=<templateId>
//   - Guest migration to DB on login (handled inside useSaveResume)
// =============================================================================

import { useState, useRef, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  LayoutTemplate,
  Pencil,
  Printer,
  RotateCcw,
  ChevronRight,
  Eye,
  EyeOff,
  BookmarkPlus,
  BookmarkCheck,
  Loader2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import Header from "@/components/layout/header";
import { BackButton, PathTrack } from "@/components/ui/components";

import { useResumeEditor } from "../_shared/hooks/useResumeEditor";
import { useSaveResume } from "../_shared/hooks/useSaveResume";
import { exportResumePdf } from "../_shared/utils/exportResumePdf";
import {
  TEMPLATES,
  DEFAULT_TEMPLATE_ID,
} from "@/resume_templates/hooks/templateRegistry";
import ResumeImportDropzone, {
  ConfidenceBadge,
} from "../_shared/components/ResumeImportDropzone";
import ResumeEditForm from "../_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "../_shared/components/ResumePreview";
import TemplateSelectorModal from "../_shared/components/TemplateSelectorModal";
import { getUserProfile } from "@/lib/auth";
import LoadingPage from "@/app/loading";

const PAGE_STATE = { SETUP: "setup", RESULTS: "results" };

export default function SingleParserPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeRef = useRef(null);

  const [pageState, setPageState] = useState(PAGE_STATE.SETUP);
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [confidence, setConfidence] = useState(null);
  const [pageZoom, setPageZoom] = useState(0.7);
  const [savedResumeId, setSavedResumeId] = useState(null);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const editor = useResumeEditor();
  const {
    saveResume,
    updateResume,
    saving,
    error: saveError,
    AuthGate,
    dbStorage,
  } = useSaveResume();

  // ---------------------------------------------------------------------------
  // Pre-load from history — ?id=<resumeId>&template=<templateId>
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const id = searchParams.get("id");
    const templateId = searchParams.get("template");
    if (!id) return;

    dbStorage.getOne(id).then((resume) => {
      if (!resume) return;
      editor.loadFromParsed(resume.data);
      setSelectedTemplate(
        templateId || resume.templateId || DEFAULT_TEMPLATE_ID,
      );
      setSavedResumeId(resume.id);
      setPageState(PAGE_STATE.RESULTS);
    });
  }, []);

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

  const handleParsed = (resumeData, score) => {
    editor.loadFromParsed(resumeData);
    setConfidence(score);
    setSavedResumeId(null);
    setPageState(PAGE_STATE.RESULTS);
  };

  const handleStartOver = () => {
    editor.resetToDefault();
    setConfidence(null);
    setShowEditForm(false);
    setSavedResumeId(null);
    setPageState(PAGE_STATE.SETUP);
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

  const handleSave = async () => {
    if (savedResumeId) {
      await updateResume(savedResumeId, {
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
      });
    } else {
      const result = await saveResume({
        resumeData: editor.resumeData,
        templateId: selectedTemplate,
        source: "single",
      });
      if (result?.id) setSavedResumeId(result.id);
    }
  };

  const isResults = pageState === PAGE_STATE.RESULTS;
  const isSaved = !!savedResumeId;

  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) {
        setUser(data);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  // if (loading || !user) {
  //   return <LoadingPage />;
  // }

  const path = [
    { label: "Home", onClick: () => router.push("/") },
    { label: "Tools", onClick: () => router.push("/tools") },
    {
      label: "Resume Parser",
      onClick: () => router.push("/tools/resume-parser"),
    },
    { label: "Single" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <AuthGate />
      <Header user={user} />

      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            {/* <BackButton returnTo="" onClick={() => router.back()} /> */}

            <PathTrack path={path} />

            {/* <div className="flex justify-start items-center gap-1.5 text-sm text-gray-500">
              <span>Resume Parser</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span
                className={isResults ? "text-purple-700 font-semibold" : ""}
              >
                {isResults ? "Results" : "Setup"}
              </span>
            </div> */}

            {isResults && (
              <div className="flex items-center gap-2 flex-wrap justify-end">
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

                <button
                  onClick={() => setShowEditForm((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    showEditForm
                      ? "bg-purple-600 text-white hover:bg-purple-700"
                      : "border-2 border-purple-300 text-purple-700 hover:bg-purple-50"
                  }`}
                >
                  <Pencil className="w-4 h-4" />
                  {showEditForm ? "Done Editing" : "Edit Fields"}
                </button>

                <button
                  onClick={() => setShowTemplateSelector(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-all"
                >
                  <LayoutTemplate className="w-4 h-4" />
                  Template
                </button>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 ${
                    isSaved
                      ? "bg-emerald-50 text-emerald-700 border-2 border-emerald-300 hover:bg-emerald-100"
                      : "bg-purple-600 text-white hover:bg-purple-700"
                  }`}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                    </>
                  ) : isSaved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4" /> Saved
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-4 h-4" /> Save
                    </>
                  )}
                </button>

                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>

                <button
                  onClick={handleStartOver}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start Over
                </button>
              </div>
            )}
          </div>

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

          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            templates={TEMPLATES}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={setSelectedTemplate}
            size="lg"
          />

          {/* ── SETUP ──────────────────────────────────────────────────── */}
          <AnimatePresence mode="wait">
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
                      onParsed={handleParsed}
                      onError={(msg) => console.warn("Parse error:", msg)}
                    />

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

            {/* ── RESULTS ──────────────────────────────────────────────── */}
            {pageState === PAGE_STATE.RESULTS && (
              <Motion.div
                key="results"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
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
                    {isSaved && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <BookmarkCheck className="w-3 h-3" /> Saved
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className={`grid gap-4 ${showEditForm ? "grid-cols-1 lg:grid-cols-[45%_55%]" : "grid-cols-1"}`}
                >
                  <AnimatePresence>
                    {showEditForm && (
                      <Motion.div
                        key="edit-form"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.25 }}
                      >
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
                    />
                  )}
                </div>
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style jsx global>
        {PRINT_STYLES}
      </style>
    </div>
  );
}
