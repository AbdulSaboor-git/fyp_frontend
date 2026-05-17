"use client";

// =============================================================================
// useBulkParserDraft.js — localStorage persistence for the bulk parser flow
//
// Persists queue items (serializable parts only — no File objects),
// savedIds map, globalTemplate, and timestamps so that a page refresh
// on the results page does not lose parsed data.
//
// Draft shape:
// {
//   items        : SerializableQueueItem[],   // File object stripped out
//   savedIds     : { [queueItemId]: dbId },
//   globalTemplate: string,
//   updatedAt    : string,   // ISO timestamp
// }
//
// SerializableQueueItem = QueueItem minus `file` (we can't store File objects)
// =============================================================================

import { useCallback, useEffect, useRef } from "react";

const DRAFT_KEY = "ResumeParser-bulk-draft";
const DEBOUNCE_MS = 600;

// ─── Raw localStorage helpers ─────────────────────────────────────────────────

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
    console.warn("[BulkParserDraft] localStorage write failed:", e);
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

// ─── Serialise queue items (strip File objects) ───────────────────────────────

function serializeItems(items) {
  return items.map(({ file: _file, ...rest }) => rest);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBulkParserDraft() {
  const debounceTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  // ── Read ──────────────────────────────────────────────────────────────────

  /** Returns the full draft object, or null if none exists. */
  const loadDraft = useCallback(() => readRaw(), []);

  /** Returns true if a draft exists with at least one item. */
  const hasDraft = useCallback(() => {
    const d = readRaw();
    return !!d?.items?.length;
  }, []);

  // ── Write (debounced) ──────────────────────────────────────────────────────

  /**
   * Persist current queue state.
   * Debounced — safe to call on every queue update.
   *
   * @param {{ items: QueueItem[], savedIds: object, globalTemplate: string }} param
   */
  const saveDraft = useCallback(({ items, savedIds, globalTemplate }) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      writeRaw({
        items: serializeItems(items),
        savedIds,
        globalTemplate,
        updatedAt: new Date().toISOString(),
      });
    }, DEBOUNCE_MS);
  }, []);

  /**
   * Same as saveDraft but fires immediately (no debounce).
   * Use right before router.push() to results page so data is available.
   */
  const saveDraftImmediate = useCallback(
    ({ items, savedIds, globalTemplate }) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      writeRaw({
        items: serializeItems(items),
        savedIds,
        globalTemplate,
        updatedAt: new Date().toISOString(),
      });
    },
    [],
  );

  // ── Clear ──────────────────────────────────────────────────────────────────

  /** Wipe the draft completely. Call on "Start Over". */
  const clearDraft = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    removeRaw();
  }, []);

  // ── Partial updates ────────────────────────────────────────────────────────

  /** Update savedIds in an existing draft without reserialising items. */
  const updateSavedIds = useCallback((savedIds) => {
    const existing = readRaw();
    if (!existing) return;
    writeRaw({ ...existing, savedIds, updatedAt: new Date().toISOString() });
  }, []);

  /** Update a single item's resumeData in the draft (after edit-modal save). */
  const updateItemInDraft = useCallback((id, resumeData, templateOverride) => {
    const existing = readRaw();
    if (!existing?.items) return;
    writeRaw({
      ...existing,
      items: existing.items.map((item) =>
        item.id === id
          ? {
              ...item,
              resumeData,
              isDirty: true,
              ...(templateOverride ? { templateOverride } : {}),
            }
          : item,
      ),
      updatedAt: new Date().toISOString(),
    });
  }, []);

  return {
    loadDraft,
    hasDraft,
    saveDraft,
    saveDraftImmediate,
    clearDraft,
    updateSavedIds,
    updateItemInDraft,
  };
}
