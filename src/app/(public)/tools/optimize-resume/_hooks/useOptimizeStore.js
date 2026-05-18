"use client";

// =============================================================================
// useOptimizeStore.js
//
// localStorage-backed store for the Resume Optimizer multi-page flow.
//
// FIX: Added `parsedJDCache` — the parsed JD object used for both before AND
// after ATS scoring. Caching it ensures that:
//   a) Both scores use the identical JD → scores are directly comparable
//   b) The "Re-score" button on the results page can re-run scoring without
//      re-parsing the JD
//   c) Scores shown here match what you'd get in the ATS scorer tool when
//      passing the same structured resume JSON + JD
//
// Keys:
//   opt_resume_mode         — "general" | "job_specific"
//   opt_resume_jdText       — job description string
//   opt_resume_parsedJD     — parsed JD JSON (cached for re-scoring)  ← NEW
//   opt_resume_parsed       — parsed resume JSON (before editing)
//   opt_resume_parseConf    — parse confidence value
//   opt_resume_draft        — live editor state (post-edit snapshot sent to API)
//   opt_resume_submitted    — snapshot locked in before optimisation
//   opt_resume_optimized    — optimised resume returned by API
//   opt_resume_changeMap    — change_map from API
//   opt_resume_keywords     — keywords_used from API
//   opt_resume_diffSections — computed diff sections array
//   opt_resume_beforeATS    — ATS score before
//   opt_resume_afterATS     — ATS score after
//   opt_resume_selectedTpl  — selected template id
//   opt_resume_savedId      — saved resume DB id (if saved)
// =============================================================================

import { useState, useCallback } from "react";

const PREFIX = "opt_resume_";

function read(key, fallback = null) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  if (typeof window === "undefined") return;
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(PREFIX + key);
    } else {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    }
  } catch {
    /* quota exceeded — silently ignore */
  }
}

function clearAll() {
  if (typeof window === "undefined") return;
  const keys = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX));
  keys.forEach((k) => localStorage.removeItem(k));
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useOptimizeStore() {
  const [mode, _setMode] = useState(() => read("mode", "job_specific"));
  const [jdText, _setJdText] = useState(() => read("jdText", ""));
  // NEW: cached parsed JD — same object used for before + after scoring
  const [parsedJDCache, _setParsedJDCache] = useState(() =>
    read("parsedJD", null),
  );
  const [parsedResume, _setParsedResume] = useState(() => read("parsed", null));
  const [parseConfidence, _setParseConf] = useState(() =>
    read("parseConf", null),
  );
  const [draftResume, _setDraftResume] = useState(() => read("draft", null));
  const [submittedResume, _setSubmittedResume] = useState(() =>
    read("submitted", null),
  );
  const [optimizedResume, _setOptimizedResume] = useState(() =>
    read("optimized", null),
  );
  const [changeMap, _setChangeMap] = useState(() => read("changeMap", null));
  const [keywords, _setKeywords] = useState(() => read("keywords", []));
  const [diffSections, _setDiffSections] = useState(() =>
    read("diffSections", []),
  );
  const [beforeATS, _setBeforeATS] = useState(() => read("beforeATS", null));
  const [afterATS, _setAfterATS] = useState(() => read("afterATS", null));
  const [selectedTemplate, _setSelectedTemplate] = useState(() =>
    read("selectedTpl", null),
  );
  const [savedResumeId, _setSavedResumeId] = useState(() =>
    read("savedId", null),
  );

  // Persisted setters
  const setMode = useCallback((v) => {
    write("mode", v);
    _setMode(v);
  }, []);
  const setJdText = useCallback((v) => {
    write("jdText", v);
    _setJdText(v);
  }, []);
  // NEW setter
  const setParsedJDCache = useCallback((v) => {
    write("parsedJD", v);
    _setParsedJDCache(v);
  }, []);
  const setParsedResume = useCallback((v) => {
    write("parsed", v);
    _setParsedResume(v);
  }, []);
  const setParseConfidence = useCallback((v) => {
    write("parseConf", v);
    _setParseConf(v);
  }, []);
  const setDraftResume = useCallback((v) => {
    write("draft", v);
    _setDraftResume(v);
  }, []);
  const setSubmittedResume = useCallback((v) => {
    write("submitted", v);
    _setSubmittedResume(v);
  }, []);
  const setOptimizedResume = useCallback((v) => {
    write("optimized", v);
    _setOptimizedResume(v);
  }, []);
  const setChangeMap = useCallback((v) => {
    write("changeMap", v);
    _setChangeMap(v);
  }, []);
  const setKeywords = useCallback((v) => {
    write("keywords", v);
    _setKeywords(v);
  }, []);
  const setDiffSections = useCallback((v) => {
    write("diffSections", v);
    _setDiffSections(v);
  }, []);
  const setBeforeATS = useCallback((v) => {
    write("beforeATS", v);
    _setBeforeATS(v);
  }, []);
  const setAfterATS = useCallback((v) => {
    write("afterATS", v);
    _setAfterATS(v);
  }, []);
  const setSelectedTemplate = useCallback((v) => {
    write("selectedTpl", v);
    _setSelectedTemplate(v);
  }, []);
  const setSavedResumeId = useCallback((v) => {
    write("savedId", v);
    _setSavedResumeId(v);
  }, []);

  // Full reset — clears all localStorage keys and state
  const resetAll = useCallback(() => {
    clearAll();
    _setMode("job_specific");
    _setJdText("");
    _setParsedJDCache(null);
    _setParsedResume(null);
    _setParseConf(null);
    _setDraftResume(null);
    _setSubmittedResume(null);
    _setOptimizedResume(null);
    _setChangeMap(null);
    _setKeywords([]);
    _setDiffSections([]);
    _setBeforeATS(null);
    _setAfterATS(null);
    _setSavedResumeId(null);
  }, []);

  const hasResume = !!parsedResume;
  const hasResults = !!optimizedResume;

  return {
    // State
    mode,
    setMode,
    jdText,
    setJdText,
    parsedJDCache,       // ← NEW
    setParsedJDCache,    // ← NEW
    parsedResume,
    setParsedResume,
    parseConfidence,
    setParseConfidence,
    draftResume,
    setDraftResume,
    submittedResume,
    setSubmittedResume,
    optimizedResume,
    setOptimizedResume,
    changeMap,
    setChangeMap,
    keywords,
    setKeywords,
    diffSections,
    setDiffSections,
    beforeATS,
    setBeforeATS,
    afterATS,
    setAfterATS,
    selectedTemplate,
    setSelectedTemplate,
    savedResumeId,
    setSavedResumeId,
    // Utils
    resetAll,
    hasResume,
    hasResults,
  };
}
