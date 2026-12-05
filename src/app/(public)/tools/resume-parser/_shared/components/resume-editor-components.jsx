"use client";

import { motion as Motion } from "framer-motion";
import {
  IoChevronDown,
  IoChevronUp,
  IoAdd,
  IoTrash,
  IoCloudUploadOutline,
} from "react-icons/io5";

// -----------------
// Collapsible Section
// -----------------
export function Section({ title, expanded, toggle, children }) {
  return (
    <div
      className="bg-white rounded-2xl shadow-xs border
    border-gray-200 hover:border-gray-300 overflow-hidden transition-colors duration-200"
    >
      <button
        onClick={toggle}
        className={`w-full flex justify-between items-center pl-8 pr-6 py-4 text-left 
            
          ${
            expanded
              ? "bg-gray-50 border-b border-gray-200 hover:bg-gray-100/80"
              : "bg-white hover:bg-gray-50"
          }
          transition-all duration-300`}
      >
        <span className="font-bold text-base text-gray-800/90">{title}</span>
        <span
          className={`text-purple-600 text-base sm:text-xl ${expanded ? "-rotate-180" : ""} transition-transform duration-300`}
        >
          {<IoChevronDown />}
        </span>
      </button>
      <Motion.div
        initial={false}
        animate={{
          height: expanded ? "auto" : 0,
          opacity: expanded ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <div className="p-6 space-y-4">{children}</div>
      </Motion.div>
    </div>
  );
}

// -----------------
// Text Input
// -----------------
// export function InputField({
//   label,
//   value,
//   onChange,
//   placeholder,
//   type = "text",
// }) {
//   return (
//     <div className="flex flex-col">
//       <label className="text-sm font-semibold text-gray-700 mb-1.5">
//         {label}
//       </label>
//       <input
//         type={type}
//         placeholder={placeholder || ""}
//         value={value || ""}
//         onChange={(e) => onChange(e.target.value)}
//         className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all duration-200 placeholder:text-gray-400"
//       />
//     </div>
//   );
// }

// -----------------
// Add Button
// -----------------
export function AddButton({ onClick, text }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex flex-row-reverse items-center gap-1 text-sm font-semibold text-purple-600 hover:text-purple-700 
      transition-all duration-200"
    >
      <IoAdd className="text-lg" /> {text}
    </button>
  );
}

// -----------------
// Remove Button
// -----------------
export function RemoveButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="p-2 text-red-500 hover:text-white hover:bg-red-500 rounded-lg transition-all duration-200 "
      title="Remove"
    >
      <IoTrash className="text-lg" />
    </button>
  );
}

// -----------------
// Action Button (Top Actions)
// -----------------
export function ActionButton({ text, onClick, variant = "primary" }) {
  const variants = {
    primary: "bg-purple-600 hover:bg-purple-700 text-white",
    secondary: "bg-gray-600 hover:bg-gray-700 text-white",
    success: "bg-green-600 hover:bg-green-700 text-white",
  };

  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${variants[variant]}`}
    >
      {text}
    </button>
  );
}

// -----------------
// File Upload Button
// -----------------
export function FileUploadButton({
  text,
  onChange,
  accept = ".pdf,.doc,.docx",
}) {
  return (
    <label className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer transition-colors">
      <IoCloudUploadOutline className="text-xl" />
      {text}
      <input
        type="file"
        className="hidden"
        onChange={onChange}
        accept={accept}
      />
    </label>
  );
}

// -----------------
// Section Card (for nested items like jobs, education, projects)
// Accepts an optional dragHandle rendered in the top-left corner for
// drag-to-reorder support via @dnd-kit/sortable.
// -----------------
export function SectionCard({ children, onRemove, dragHandle }) {
  return (
    <div
      className="relative p-5 bg-gray-50/70 border border-gray-200/70 rounded-xl
      transition-colors duration-200 mb-3"
    >
      <div className="absolute top-3 left-3 flex items-center gap-1">
        {dragHandle}
      </div>
      {onRemove && (
        <div className="absolute top-3 right-3">
          <RemoveButton onClick={onRemove} />
        </div>
      )}
      <div className="space-y-3 pt-6">{children}</div>
    </div>
  );
}

// -----------------
// Empty State
// -----------------
export function EmptyState({ icon, title, description }) {
  return (
    <div className="text-center py-12 px-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
      <div className="text-gray-400 mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

// -----------------
// Badge
// -----------------
export function Badge({ text, variant = "default" }) {
  const variants = {
    default: "bg-gray-100 text-gray-700",
    success: "bg-green-100 text-green-700",
    warning: "bg-yellow-100 text-yellow-700",
    danger: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700",
  };

  return (
    <span
      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${variants[variant]}`}
    >
      {text}
    </span>
  );
}
