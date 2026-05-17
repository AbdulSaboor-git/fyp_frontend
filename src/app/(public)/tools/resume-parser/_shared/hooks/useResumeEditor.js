"use client";

// =============================================================================
// useResumeEditor.js — Custom hook encapsulating all resume editor state
//
// Changes from original:
//  - Added `sectionOrder` state — an ordered array of section keys that drives
//    the render order in ResumeEditForm. Defaults to DEFAULT_SECTION_ORDER.
//  - Added `reorderSections(fromIndex, toIndex)` — called by the top-level
//    section drag-and-drop in ResumeEditForm.
//  - `loadFromParsed` and `resetToDefault` reset sectionOrder too.
//  - Everything else is identical to the original.
// =============================================================================

import { useState, useCallback } from "react";
import {
  createDefaultResumeData,
  DEFAULT_EXPANDED_SECTIONS,
  deriveExpandedSections,
} from "../constants/schema";

// ---------------------------------------------------------------------------
// DEFAULT_SECTION_ORDER
//
// The canonical order sections appear in the editor (and conceptually in the
// resume). Contact and Summary are intentionally excluded — they're always
// pinned to the top and not reorderable (same as before).
//
// Add any new sections here when you extend the schema.
// ---------------------------------------------------------------------------
export const DEFAULT_SECTION_ORDER = [
  "experience",
  "education",
  "skills",
  "tools",
  "projects",
  "certifications",
  "languages",
  "awards",
  "achievements",
  "volunteer",
  "hobbies",
  "publications",
];

export function useResumeEditor(initialData = null) {
  const [resumeData, setResumeData] = useState(
    () => initialData ?? createDefaultResumeData(),
  );

  const [expandedSections, setExpandedSections] = useState(() =>
    initialData
      ? deriveExpandedSections(initialData)
      : DEFAULT_EXPANDED_SECTIONS,
  );

  // ── NEW: section order state ──────────────────────────────────────────────
  const [sectionOrder, setSectionOrder] = useState(() => DEFAULT_SECTION_ORDER);

  // ---------------------------------------------------------------------------
  // Section expand/collapse
  // ---------------------------------------------------------------------------
  const toggleSection = useCallback((section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const expandAllSections = useCallback(() => {
    setExpandedSections((prev) =>
      Object.fromEntries(Object.keys(prev).map((k) => [k, true])),
    );
  }, []);

  const collapseAllSections = useCallback(() => {
    setExpandedSections((prev) =>
      Object.fromEntries(Object.keys(prev).map((k) => [k, false])),
    );
  }, []);

  // ---------------------------------------------------------------------------
  // updateField
  // ---------------------------------------------------------------------------
  const updateField = useCallback((path, value) => {
    setResumeData((prev) => {
      const newData = structuredClone(prev);
      const keys = path.split(".");
      let current = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  }, []);

  // ---------------------------------------------------------------------------
  // updateArrayItem
  // ---------------------------------------------------------------------------
  const updateArrayItem = useCallback((section, index, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // updateNestedArray
  // ---------------------------------------------------------------------------
  const updateNestedArray = useCallback(
    (section, itemIndex, field, subIndex, value) => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) => {
          if (i !== itemIndex) return item;
          const newArr = [...item[field]];
          newArr[subIndex] = value;
          return { ...item, [field]: newArr };
        }),
      }));
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // updateNestedObject
  // ---------------------------------------------------------------------------
  const updateNestedObject = useCallback(
    (section, itemIndex, field, subField, value) => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? { ...item, [field]: { ...item[field], [subField]: value } }
            : item,
        ),
      }));
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // addToArray
  // ---------------------------------------------------------------------------
  const addToArray = useCallback((section, templateOrValue) => {
    const item =
      typeof templateOrValue === "function"
        ? templateOrValue()
        : templateOrValue;
    setResumeData((prev) => ({
      ...prev,
      [section]: [...prev[section], item],
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // removeFromArray
  // ---------------------------------------------------------------------------
  const removeFromArray = useCallback((section, index) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // addToNestedArray
  // ---------------------------------------------------------------------------
  const addToNestedArray = useCallback(
    (section, itemIndex, field, value = "") => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? { ...item, [field]: [...(item[field] ?? []), value] }
            : item,
        ),
      }));
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // removeFromNestedArray
  // ---------------------------------------------------------------------------
  const removeFromNestedArray = useCallback(
    (section, itemIndex, field, subIndex) => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? {
                ...item,
                [field]: item[field].filter((_, si) => si !== subIndex),
              }
            : item,
        ),
      }));
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // resetToDefault — wipe state back to a blank resume
  // ---------------------------------------------------------------------------
  const resetToDefault = useCallback(() => {
    setResumeData(createDefaultResumeData());
    setExpandedSections(DEFAULT_EXPANDED_SECTIONS);
    setSectionOrder(DEFAULT_SECTION_ORDER); // ← reset order too
  }, []);

  // ---------------------------------------------------------------------------
  // loadFromParsed — seed state from parser output
  // ---------------------------------------------------------------------------
  const loadFromParsed = useCallback((parsedData) => {
    setResumeData(parsedData);
    setExpandedSections(deriveExpandedSections(parsedData));
    setSectionOrder(DEFAULT_SECTION_ORDER); // ← reset order on fresh load
  }, []);

  // ---------------------------------------------------------------------------
  // replaceResumeData
  // ---------------------------------------------------------------------------
  const replaceResumeData = useCallback((data) => {
    setResumeData(data);
  }, []);

  // ---------------------------------------------------------------------------
  // reorderArray — move item within a section's items list (existing behaviour)
  // ---------------------------------------------------------------------------
  const reorderArray = useCallback((section, fromIndex, toIndex) => {
    setResumeData((prev) => {
      const arr = [...prev[section]];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      return { ...prev, [section]: arr };
    });
  }, []);

  // ---------------------------------------------------------------------------
  // setSectionOrderDirect — set section order from a saved array (no splice)
  // Used when restoring from localStorage draft or DB.
  // ---------------------------------------------------------------------------
  const setSectionOrderDirect = useCallback((order) => {
    // Only apply keys that are still valid (guards against schema changes)
    const valid = order.filter((k) => DEFAULT_SECTION_ORDER.includes(k));
    // Append any new sections not in the saved order
    const missing = DEFAULT_SECTION_ORDER.filter((k) => !valid.includes(k));
    setSectionOrder([...valid, ...missing]);
  }, []);

  // ---------------------------------------------------------------------------
  // reorderSections — NEW: move a whole section up/down in the editor
  // Called by the top-level DnD in ResumeEditForm.
  // ---------------------------------------------------------------------------
  const reorderSections = useCallback((fromIndex, toIndex) => {
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return {
    resumeData,
    setResumeData,
    expandedSections,
    toggleSection,
    expandAllSections,
    collapseAllSections,
    updateField,
    updateArrayItem,
    updateNestedArray,
    updateNestedObject,
    addToArray,
    removeFromArray,
    addToNestedArray,
    removeFromNestedArray,
    resetToDefault,
    loadFromParsed,
    replaceResumeData,
    reorderArray,
    // ── NEW exports ──
    sectionOrder,
    reorderSections,
    setSectionOrderDirect,
  };
}
