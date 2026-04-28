import React, { useState } from "react";
import ResumeImportDropzone from "@/app/(public)/tools/resume-parser/_shared/components/ResumeImportDropzone";
import { FileText, PenLine } from "lucide-react";
import { Divider } from "@/components/ui/components";
import { TEMPLATES } from "@/resume_templates/hooks/templateRegistry";
import { motion as Motion } from "framer-motion";

export default function ImportAndParseResume({
  handleResumeImport,
  handleBuildManually,
  selectedTemplate,
  setSelectedTemplate,
  setShowTemplateSelector,
  allowStartWithBlank = false,
  allowTemplateSelection = false,
  bulkImport = false,
  maxFiles = 5,
  selectedFiles = [],
  setSelectedFiles,
  // Optional override for the card header (defaults to "Resume Parser")
  title,
  subtitle,
}) {
  const [error, setError] = useState(null);
  return (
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
                {title ?? `${bulkImport ? "Bulk " : ""}Resume Parser`}
              </h1>
              <p className="text-purple-200 text-sm">
                {subtitle ?? (bulkImport
                  ? `Parse up to ${maxFiles} resumes at once`
                  : "Upload a resume to parse it")}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <ResumeImportDropzone
            label={bulkImport ? `Upload Resumes` : "Upload Resume"}
            onParsed={handleResumeImport}
            onError={(msg) => {
              console.warn("Parse error:", msg);
              setError(msg);
            }}
            bulkImport={bulkImport}
            maxFiles={maxFiles}
            selectedFiles={selectedFiles}
            setSelectedFiles={setSelectedFiles}
          />
          {allowStartWithBlank && (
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
          )}
          {allowTemplateSelection && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                {bulkImport
                  ? "Select a Template for All Resumes"
                  : "Select a Template to Start With"}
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
                      <p className="text-xs text-gray-500">{t.description}</p>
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
          )}
          {bulkImport && (
            <button
              onClick={handleResumeImport}
              disabled={!selectedFiles.length || error}
              className="w-full py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-all 
              disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100
              flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Parse{" "}
              {selectedFiles.length > 0
                ? `${selectedFiles.length} Resume${selectedFiles.length > 1 ? "s" : ""}`
                : "Resumes"}
            </button>
          )}
        </div>
      </div>
    </Motion.div>
  );
}
