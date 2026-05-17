// hooks/useResumeBuilderStorage.js
// Persists resume builder state to localStorage under "ResumeBuilder-draft"
// so data survives page refreshes.

import { useEffect, useCallback, useRef } from "react";

const STORAGE_KEY = "ResumeBuilder-draft";

/**
 * Reads the persisted draft from localStorage.
 * Returns null if nothing is stored or JSON is invalid.
 */
export function readResumeBuilderDraft() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Writes the draft to localStorage.
 * @param {{ resumeData: object, templateId: string, sectionOrder: string[] }} draft
 */
export function writeResumeBuilderDraft(draft) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // quota exceeded or private-browsing restriction — fail silently
  }
}

/**
 * Clears the persisted draft from localStorage.
 */
export function clearResumeBuilderDraft() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Hook that auto-saves `resumeData`, `templateId`, and `sectionOrder`
 * to localStorage whenever any of them change, debounced by 500 ms.
 *
 * Usage:
 *   useResumeBuilderStorage({ resumeData, templateId, sectionOrder });
 */
export function useResumeBuilderStorage({
  resumeData,
  templateId,
  sectionOrder,
}) {
  const timerRef = useRef(null);

  const persist = useCallback(() => {
    writeResumeBuilderDraft({ resumeData, templateId, sectionOrder });
  }, [resumeData, templateId, sectionOrder]);

  useEffect(() => {
    // Debounce writes so rapid keystrokes don't hammer localStorage
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(persist, 500);
    return () => clearTimeout(timerRef.current);
  }, [persist]);
}
