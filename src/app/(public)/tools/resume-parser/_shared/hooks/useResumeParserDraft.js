"use client";

import { useCallback, useEffect, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const DRAFT_KEY = "ResumeParser-single-draft";
const DEBOUNCE_MS = 800;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function readRaw() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeRaw(payload) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch (e) {
    // Quota exceeded or private browsing — fail silently
    console.warn("[ResumeParserDraft] localStorage write failed:", e);
  }
}

function removeRaw() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* noop */
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
/**
 * useResumeParserDraft
 *
 * Manages a localStorage draft for the resume-parser/single flow.
 * Draft shape:
 * {
 *   resumeData   : object,
 *   templateId   : string,
 *   confidence   : number | null,
 *   savedResumeId: string | null,
 *   synced       : boolean,   // true = last write was also persisted to DB
 *   updatedAt    : string,    // ISO timestamp
 * }
 *
 * Writes are debounced by DEBOUNCE_MS to avoid hammering localStorage
 * on every keystroke in the edit form.
 */
export function useResumeParserDraft() {
  const debounceTimer = useRef(null);

  // Flush the debounce timer on unmount so we don't write to a dead component
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  // ── Read ──────────────────────────────────────────────────────────────────
  /** Returns the full draft object, or null if none exists. */
  const loadDraft = useCallback(() => readRaw(), []);

  /** Returns true if a draft exists AND has resumeData. */
  const hasDraft = useCallback(() => {
    const d = readRaw();
    return !!d?.resumeData;
  }, []);

  // ── Write (debounced) ──────────────────────────────────────────────────────
  /**
   * Persist current editor state. Marks synced=false (data changed since last DB save).
   * Debounced — safe to call on every keystroke.
   */
  const saveDraft = useCallback(
    ({
      resumeData,
      templateId,
      confidence = null,
      savedResumeId = null,
      sectionOrder = null,
    }) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);

      debounceTimer.current = setTimeout(() => {
        const existing = readRaw();
        writeRaw({
          resumeData,
          templateId,
          confidence: confidence ?? existing?.confidence ?? null,
          savedResumeId: savedResumeId ?? existing?.savedResumeId ?? null,
          sectionOrder: sectionOrder ?? existing?.sectionOrder ?? null,
          synced: false,
          updatedAt: new Date().toISOString(),
        });
      }, DEBOUNCE_MS);
    },
    [],
  );

  /**
   * Same as saveDraft but fires immediately (no debounce).
   * Use after a confirmed parse — you want the data in localStorage
   * before router.push() fires.
   */
  const saveDraftImmediate = useCallback(
    ({
      resumeData,
      templateId,
      confidence = null,
      savedResumeId = null,
      sectionOrder = null,
    }) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      writeRaw({
        resumeData,
        templateId,
        confidence,
        savedResumeId,
        sectionOrder,
        synced: false,
        updatedAt: new Date().toISOString(),
      });
    },
    [],
  );

  // ── Sync marker ───────────────────────────────────────────────────────────
  /**
   * Call after a successful DB save. Marks the draft as synced and records
   * the DB id — but does NOT clear the draft (per product decision).
   */
  const markSynced = useCallback((savedResumeId) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    const existing = readRaw();
    if (!existing) return;
    writeRaw({
      ...existing,
      savedResumeId,
      synced: true,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  // ── Clear ──────────────────────────────────────────────────────────────────
  /**
   * Wipe the draft completely. Call only on explicit "Start Over".
   */
  const clearDraft = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    removeRaw();
  }, []);

  // ── Template shortcut ──────────────────────────────────────────────────────
  /**
   * Update only the templateId in the existing draft without touching anything else.
   * Immediate write (template changes are discrete, not keystrokes).
   */
  const updateDraftTemplate = useCallback((templateId) => {
    const existing = readRaw();
    if (!existing) return;
    writeRaw({
      ...existing,
      templateId,
      synced: false,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  return {
    loadDraft,
    hasDraft,
    saveDraft,
    saveDraftImmediate,
    markSynced,
    clearDraft,
    updateDraftTemplate,
  };
}
