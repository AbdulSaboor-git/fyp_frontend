"use client";

import { Modal } from "@/components/ui/components";
import { FileText } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { TEMPLATES } from "@/resume_templates/hooks/templateRegistry";

export default function TemplateSelectorModal({
  isOpen,
  onClose,
  templates,
  selectedTemplate,
  onSelectTemplate,
  size = "lg",
}) {
  const handleSelectTemplate = (templateId) => {
    onSelectTemplate(templateId);
    onClose();
  };

  const sizeClasses = {
    sm: "md:grid-cols-2",
    md: "md:grid-cols-3",
    lg: "md:grid-cols-4",
    xl: "md:grid-cols-5",
  };

  return (
    <Modal
      size={size}
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Resume Template"
      subtitle="Select a professional template for your resume. All templates are ATS-friendly and optimized for applicant tracking systems."
    >
      <div className="space-y-4">
        <div className={`grid grid-cols-2 ${sizeClasses[size]} gap-4`}>
          {TEMPLATES.map((template, idx) => (
            <Motion.button
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => handleSelectTemplate(template.id)}
              className={`group flex flex-col bg-white relative overflow-hidden rounded-xl border-2 transition-all text-left ${
                selectedTemplate === template.id
                  ? "border-purple-600 shadow-md ring-2 ring-purple-200"
                  : "border-gray-200 hover:border-purple-400 hover:shadow-md"
              }`}
            >
              {/* Template Preview Image */}
              <div className="aspect-[8.5/11] bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
                {/* Placeholder preview - shows resume structure */}
                <div className="absolute inset-0 p-4">
                  <div className="bg-white h-full rounded-lg shadow-inner p-3 overflow-hidden">
                    {/* Header mockup */}
                    <div className="border-b-2 border-gray-900 pb-2 mb-2">
                      <div className="h-3 bg-gray-900 rounded w-2/3 mb-1"></div>
                      <div className="h-2 bg-gray-600 rounded w-1/2"></div>
                    </div>

                    {/* Contact info mockup */}
                    <div className="flex gap-2 mb-3">
                      <div className="h-1.5 bg-gray-400 rounded w-16"></div>
                      <div className="h-1.5 bg-gray-400 rounded w-20"></div>
                      <div className="h-1.5 bg-gray-400 rounded w-16"></div>
                    </div>

                    {/* Content sections mockup */}
                    <div className="space-y-3">
                      {/* Section 1 */}
                      <div>
                        <div className="h-2 bg-gray-800 rounded w-24 mb-1 border-b border-gray-800"></div>
                        <div className="space-y-1">
                          <div className="h-1.5 bg-gray-300 rounded w-full"></div>
                          <div className="h-1.5 bg-gray-300 rounded w-5/6"></div>
                          <div className="h-1.5 bg-gray-300 rounded w-4/5"></div>
                        </div>
                      </div>

                      {/* Section 2 */}
                      <div>
                        <div className="h-2 bg-gray-800 rounded w-28 mb-1 border-b border-gray-800"></div>
                        <div className="space-y-1.5">
                          <div>
                            <div className="h-1.5 bg-gray-400 rounded w-3/4 mb-0.5"></div>
                            <div className="h-1 bg-gray-300 rounded w-1/2"></div>
                          </div>
                          <div className="space-y-0.5 pl-2">
                            <div className="h-1 bg-gray-200 rounded w-full"></div>
                            <div className="h-1 bg-gray-200 rounded w-5/6"></div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3 */}
                      <div>
                        <div className="h-2 bg-gray-800 rounded w-20 mb-1 border-b border-gray-800"></div>
                        <div className="flex gap-2 flex-wrap">
                          <div className="h-1.5 bg-gray-300 rounded w-16"></div>
                          <div className="h-1.5 bg-gray-300 rounded w-20"></div>
                          <div className="h-1.5 bg-gray-300 rounded w-14"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selected Badge */}
                {selectedTemplate === template.id && (
                  <Motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 bg-purple-600 text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Selected
                  </Motion.div>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-purple-600/0 group-hover:bg-purple-500/5 transition-all"></div>
              </div>

              {/* Template Info */}
              <div className="p-3 bg-white border-t">
                <h3 className="font-bold text-gray-900 mb-0.5 flex items-center gap-2 text-sm">
                  <span className="line-clamp-2 min-w-fit">
                    {template.name}
                  </span>
                </h3>
                <p className="text-xs text-gray-600 line-clamp-2">
                  {template.description}
                </p>
              </div>
            </Motion.button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
