"use client";

// =============================================================================
// ResumePreview.jsx — Live resume preview panel with zoom, print, template info
//
// Purely presentational. Parent owns useReactToPrint and passes handlePrint in.
// Used by: builder, single parser, bulk edit modal.
//
// Props:
//   resumeData         — current resume data object
//   selectedTemplate   — template id string
//   onChangeTemplate   — callback to open TemplateSelectorModal
//   pageZoom           — number 0–1
//   onZoomChange       — (value: number) => void
//   printRef           — React ref forwarded to the print target div
//   onPrint            — useReactToPrint handler from parent
//   minZoom            — minimum zoom (default 0.3)
//   readOnly           — if true, hides edit-related chrome (default false)
// =============================================================================

import { Eye, Printer, LayoutTemplate, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  getTemplate,
  useTemplateComponent,
} from "@/resume_templates/hooks/templateRegistry";

export default function ResumePreview({
  resumeData,
  selectedTemplate,
  onChangeTemplate,
  pageZoom = 0.7,
  onZoomChange,
  printRef,
  onPrint,
  onExport, // async () => void — triggers PDF export, owner handles loading
  minZoom = 30,
  readOnly = false,
}) {
  const [exporting, setExporting] = useState(false);
  const TemplateComponent = useTemplateComponent(selectedTemplate);
  const templateMeta = getTemplate(selectedTemplate);

  const handlePrintClick = () => {
    if (onPrint) onPrint();
    else window.print();
  };

  const handleExportClick = async () => {
    if (!onExport || exporting) return;
    setExporting(true);
    try {
      await onExport();
    } finally {
      setExporting(false);
    }
  };

  if (!TemplateComponent)
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Loading template…
      </div>
    );

  return (
    <Motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="sticky top-[90px]"
    >
      <div className="relative flex flex-col-reverse gap-2 sm:flex-col">
        <div className="flex flex-col gap-2">
          {/* Header row */}
          <div className="flex items-center justify-between px-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-700 flex items-center gap-2">
              <Eye className="w-5 h-5 text-gray-600" />
              Live Preview
            </h2>
            <div className="flex items-center gap-2">
              {onChangeTemplate && (
                <button
                  onClick={onChangeTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-purple-700 rounded-lg font-medium hover:bg-purple-100 transition-all text-sm"
                >
                  <LayoutTemplate className="w-4 h-4" />
                  <span className="hidden sm:inline">Template</span>
                </button>
              )}
              <button
                onClick={handlePrintClick}
                className="inline-flex items-center gap-2 px-3 py-2 text-purple-700 rounded-lg font-medium hover:bg-purple-200 transition-all text-sm"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
              {onExport && (
                <button
                  onClick={handleExportClick}
                  disabled={exporting}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-all text-sm disabled:opacity-50"
                >
                  {exporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Exporting…
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" /> Export PDF
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Preview container */}
          <div className="rounded-xl overflow-auto scrollbar-hidden lg:h-[75vh]">
            <div
              className="origin-top m-3"
              style={{
                transform: `scale(${pageZoom})`,
                width: `${pageZoom * 100}%`,
              }}
            >
              <div className="p-[0in] border border-black/25 shadow-lg bg-white shadow-black/40 w-fit h-fit">
                <div id="resume-print-area" ref={printRef}>
                  <TemplateComponent resumeData={resumeData} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer bar — template name + zoom */}
        <div className="lg:w-full text-purple-800 flex flex-col lg:flex-row items-start lg:justify-end lg:items-center gap-3 lg:fixed lg:bottom-0 lg:right-0 px-2 py-1 bg-purple-50">
          <div className="text-xs flex items-center gap-2">
            <span className="font-semibold min-w-fit">Active Template:</span>
            <span className="max-w-xs truncate">{templateMeta.name}</span>
          </div>

          {onZoomChange && (
            <>
              <div className="hidden sm:block">|</div>
              <div className="text-xs font-semibold flex items-center justify-start">
                <p className="min-w-fit">Page Zoom:</p>
                <input
                  type="range"
                  value={Math.round(pageZoom * 100)}
                  min={minZoom}
                  max={100}
                  step={1}
                  className="mx-2"
                  onChange={(e) => onZoomChange(e.target.value / 100)}
                />
                <input
                  type="number"
                  className="border border-gray-400 px-2 mr-1 max-w-[56px]"
                  value={Math.round(pageZoom * 100)}
                  min={minZoom}
                  max={100}
                  step={1}
                  onChange={(e) => {
                    let zoom = Number(e.target.value);
                    if (zoom < minZoom) zoom = minZoom;
                    if (zoom > 100) zoom = 100;
                    onZoomChange(zoom / 100);
                  }}
                />
                <span>%</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Motion.div>
  );
}

// ---------------------------------------------------------------------------
// Print styles — include once at the page level via <style jsx global>
// ---------------------------------------------------------------------------
export const PRINT_STYLES = `
  @media print {
    body * { visibility: hidden; }
    #resume-print-area,
    #resume-print-area * { visibility: visible; }
    #resume-print-area {
      position: absolute;
      left: 0;
      top: 0;
      transform: none !important;
    }
  }
`;
