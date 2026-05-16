"use client";

// =============================================================================
// useResumeEditor.js — Custom hook encapsulating all resume editor state
//
// Used by:
//   - /optimize-resume/page.jsx (builder)
//   - /tools/resume-parser/single/page.jsx
//   - /tools/resume-parser/bulk/page.jsx (one instance per resume in edit modal)
//
// Contract: receives optional initialData; if omitted, starts blank.
// =============================================================================

import { useState, useCallback } from "react";
import {
  createDefaultResumeData,
  DEFAULT_EXPANDED_SECTIONS,
  deriveExpandedSections,
} from "../constants/schema";

export function useResumeEditor(initialData = null) {
  const [resumeData, setResumeData] = useState(
    () => initialData ?? createDefaultResumeData()
  );

  const [expandedSections, setExpandedSections] = useState(
    () =>
      initialData
        ? deriveExpandedSections(initialData)
        : DEFAULT_EXPANDED_SECTIONS
  );

  // ---------------------------------------------------------------------------
  // Section expand/collapse
  // ---------------------------------------------------------------------------
  const toggleSection = useCallback((section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const expandAllSections = useCallback(() => {
    setExpandedSections((prev) =>
      Object.fromEntries(Object.keys(prev).map((k) => [k, true]))
    );
  }, []);

  const collapseAllSections = useCallback(() => {
    setExpandedSections((prev) =>
      Object.fromEntries(Object.keys(prev).map((k) => [k, false]))
    );
  }, []);

  // ---------------------------------------------------------------------------
  // updateField — dot-path setter for nested scalar fields
  // e.g. updateField("contact.name", "Jane")
  // ---------------------------------------------------------------------------
  const updateField = useCallback((path, value) => {
    setResumeData((prev) => {
      // Deep clone to avoid mutating nested objects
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
  // updateArrayItem — set one field on one item in a top-level array
  // e.g. updateArrayItem("experience", 0, "title", "Engineer")
  // ---------------------------------------------------------------------------
  const updateArrayItem = useCallback((section, index, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // updateNestedArray — set one element in an array field of an array item
  // e.g. updateNestedArray("experience", 0, "description", 1, "new text")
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
    []
  );

  // ---------------------------------------------------------------------------
  // updateNestedObject — set one field on a nested object within an array item
  // e.g. updateNestedObject("experience", 0, "date_range", "start", "Jan 2020")
  // ---------------------------------------------------------------------------
  const updateNestedObject = useCallback(
    (section, itemIndex, field, subField, value) => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? { ...item, [field]: { ...item[field], [subField]: value } }
            : item
        ),
      }));
    },
    []
  );

  // ---------------------------------------------------------------------------
  // addToArray — append a new item to a top-level array section
  // Pass the template factory fn or a value directly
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
  // removeFromArray — remove item at index from a top-level array
  // ---------------------------------------------------------------------------
  const removeFromArray = useCallback((section, index) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // addToNestedArray — push a value into an array field of an array item
  // ---------------------------------------------------------------------------
  const addToNestedArray = useCallback(
    (section, itemIndex, field, value = "") => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? { ...item, [field]: [...(item[field] ?? []), value] }
            : item
        ),
      }));
    },
    []
  );

  // ---------------------------------------------------------------------------
  // removeFromNestedArray — remove element from an array field of an array item
  // ---------------------------------------------------------------------------
  const removeFromNestedArray = useCallback(
    (section, itemIndex, field, subIndex) => {
      setResumeData((prev) => ({
        ...prev,
        [section]: prev[section].map((item, i) =>
          i === itemIndex
            ? { ...item, [field]: item[field].filter((_, si) => si !== subIndex) }
            : item
        ),
      }));
    },
    []
  );

  // ---------------------------------------------------------------------------
  // resetToDefault — wipe state back to a blank resume
  // ---------------------------------------------------------------------------
  const resetToDefault = useCallback(() => {
    setResumeData(createDefaultResumeData());
    setExpandedSections(DEFAULT_EXPANDED_SECTIONS);
  }, []);

  // ---------------------------------------------------------------------------
  // loadFromParsed — seed state from parser output + auto-expand filled sections
  // ---------------------------------------------------------------------------
  const loadFromParsed = useCallback((parsedData) => {
    setResumeData(parsedData);
    setExpandedSections(deriveExpandedSections(parsedData));
  }, []);

  // ---------------------------------------------------------------------------
  // replaceResumeData — direct setter (for bulk edit modal saves)
  // ---------------------------------------------------------------------------
  const replaceResumeData = useCallback((data) => {
    setResumeData(data);
  }, []);

  // ---------------------------------------------------------------------------
  // reorderArray — move an item from one index to another within a section
  // Used by drag-and-drop in ResumeEditForm
  // ---------------------------------------------------------------------------
  const reorderArray = useCallback((section, fromIndex, toIndex) => {
    setResumeData((prev) => {
      const arr = [...prev[section]];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      return { ...prev, [section]: arr };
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
  };
}
