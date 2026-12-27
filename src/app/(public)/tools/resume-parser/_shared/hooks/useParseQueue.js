"use client";

// =============================================================================
// useParseQueue.js — Sequential parse queue for bulk resume parsing
//
// Strategy: parse one file at a time using the existing /resume/parse endpoint.
// Why sequential? Avoids rate limiting, server memory spikes, and gives users
// live per-file progress as results appear card by card.
//
// Queue item shape:
//   {
//     id: string,
//     file: File,
//     fileName: string,
//     status: 'queued' | 'parsing' | 'done' | 'failed',
//     resumeData: ResumeData | null,
//     confidence: number | null,   // 0–1 from parsing_metrics.overall_score
//     error: string | null,
//     isDirty: boolean,            // true if user edited after parsing
//   }
// =============================================================================

import { useState, useRef, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { normalizeParserOutput } from "../constants/schema";

const FILE_STATUSES = {
  QUEUED: "queued",
  PARSING: "parsing",
  DONE: "done",
  FAILED: "failed",
};

export { FILE_STATUSES };

const createQueueItem = (file) => ({
  id: crypto.randomUUID(),
  file,
  fileName: file.name,
  status: FILE_STATUSES.QUEUED,
  resumeData: null,
  confidence: null,
  error: null,
  isDirty: false,
});

export function useParseQueue() {
  const [items, setItems] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef(false);

  // ---------------------------------------------------------------------------
  // Internal: update a single item by id
  // ---------------------------------------------------------------------------
  const updateItem = useCallback((id, patch) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }, []);

  // ---------------------------------------------------------------------------
  // Internal: parse a single file, returns { resumeData, confidence } or throws
  // ---------------------------------------------------------------------------
  const parseSingleFile = async (file) => {
    const formData = new FormData();
    formData.append("resume", file);

    const res = await apiFetch("/resume/parse?tool=bulk-parser", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!data.success && data.parsedData === null) {
      throw new Error(data.message || "Parser unavailable.");
    }

    if (!data.parsedData) {
      throw new Error(data.message || "Parsing failed — no data returned.");
    }

    const parsed = data.parsedData;
    const confidence = parsed?.parsing_metrics?.overall_score ?? null;
    const resumeData = normalizeParserOutput(parsed);

    return { resumeData, confidence };
  };

  // ---------------------------------------------------------------------------
  // Internal: run queue sequentially starting from the first queued item
  // ---------------------------------------------------------------------------
  const runQueue = useCallback(
    async (queueSnapshot) => {
      setIsRunning(true);
      abortRef.current = false;

      for (const item of queueSnapshot) {
        if (abortRef.current) break;
        if (item.status !== FILE_STATUSES.QUEUED) continue;

        updateItem(item.id, { status: FILE_STATUSES.PARSING });

        try {
          const { resumeData, confidence } = await parseSingleFile(item.file);
          updateItem(item.id, {
            status: FILE_STATUSES.DONE,
            resumeData,
            confidence,
            error: null,
          });
        } catch (err) {
          updateItem(item.id, {
            status: FILE_STATUSES.FAILED,
            error: err.message || "Unknown error",
          });
        }
      }

      setIsRunning(false);
    },
    [updateItem],
  );

  // ---------------------------------------------------------------------------
  // initQueue — set files and immediately start parsing
  // Call this when the user clicks "Parse All" on the setup step
  // ---------------------------------------------------------------------------
  const initQueue = useCallback(
    (files) => {
      const newItems = files.map(createQueueItem);
      setItems(newItems);
      runQueue(newItems);
    },
    [runQueue],
  );

  // ---------------------------------------------------------------------------
  // retryFailed — re-queue all failed items and re-run the queue
  // Only failed items are retried; done items are untouched
  // ---------------------------------------------------------------------------
  const retryFailed = useCallback(() => {
    setItems((prev) => {
      const reset = prev.map((item) =>
        item.status === FILE_STATUSES.FAILED
          ? { ...item, status: FILE_STATUSES.QUEUED, error: null }
          : item,
      );
      // Kick off queue with reset items (async, outside setState)
      setTimeout(() => runQueue(reset), 0);
      return reset;
    });
  }, [runQueue]);

  // ---------------------------------------------------------------------------
  // retryOne — retry a single failed item by id
  // ---------------------------------------------------------------------------
  const retryOne = useCallback(
    (id) => {
      setItems((prev) => {
        const reset = prev.map((item) =>
          item.id === id && item.status === FILE_STATUSES.FAILED
            ? { ...item, status: FILE_STATUSES.QUEUED, error: null }
            : item,
        );
        setTimeout(() => runQueue(reset), 0);
        return reset;
      });
    },
    [runQueue],
  );

  // ---------------------------------------------------------------------------
  // updateResumeInGrid — called when user saves edits from the edit modal
  // ---------------------------------------------------------------------------
  const updateResumeInGrid = useCallback((id, newResumeData) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, resumeData: newResumeData, isDirty: true }
          : item,
      ),
    );
  }, []);

  // ---------------------------------------------------------------------------
  // updateTemplateForItem — override template for a single resume (bulk edit)
  // ---------------------------------------------------------------------------
  const updateTemplateForItem = useCallback((id, templateId) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, templateOverride: templateId } : item,
      ),
    );
  }, []);

  // ---------------------------------------------------------------------------
  // removeItem — remove a file from the queue (before or after parsing)
  // ---------------------------------------------------------------------------
  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // ---------------------------------------------------------------------------
  // abort — signal the running queue to stop after current item
  // ---------------------------------------------------------------------------
  const abort = useCallback(() => {
    abortRef.current = true;
  }, []);

  // ---------------------------------------------------------------------------
  // restoreFromDraft — hydrate queue from localStorage draft items
  //
  // Called on the results page when the user refreshes or returns from the
  // setup page via "Continue session". File objects are not available, so
  // any item that was still queued/parsing at the time of the refresh is
  // marked as failed (we can't re-parse without the original File).
  // Done items are restored as-is with their resumeData intact.
  // ---------------------------------------------------------------------------
  const restoreFromDraft = useCallback((draftItems) => {
    const restored = draftItems.map((item) => ({
      ...item,
      file: null, // File object not serialisable — gone after refresh
      // Demote any in-flight statuses to failed so user can see clearly
      status:
        item.status === FILE_STATUSES.QUEUED ||
        item.status === FILE_STATUSES.PARSING
          ? FILE_STATUSES.FAILED
          : item.status,
      error:
        item.status === FILE_STATUSES.QUEUED ||
        item.status === FILE_STATUSES.PARSING
          ? "Page was refreshed before this file finished parsing. Please start a new session to retry."
          : item.error,
    }));
    setItems(restored);
    setIsRunning(false);
  }, []);

  // ---------------------------------------------------------------------------
  // reset — clear everything back to empty
  // ---------------------------------------------------------------------------
  const reset = useCallback(() => {
    abortRef.current = true;
    setItems([]);
    setIsRunning(false);
  }, []);

  // ---------------------------------------------------------------------------
  // Derived state helpers
  // ---------------------------------------------------------------------------
  const counts = {
    total: items.length,
    queued: items.filter((i) => i.status === FILE_STATUSES.QUEUED).length,
    parsing: items.filter((i) => i.status === FILE_STATUSES.PARSING).length,
    done: items.filter((i) => i.status === FILE_STATUSES.DONE).length,
    failed: items.filter((i) => i.status === FILE_STATUSES.FAILED).length,
  };

  const isComplete =
    items.length > 0 && counts.queued === 0 && counts.parsing === 0;
  const hasFailures = counts.failed > 0;
  const doneItems = items.filter((i) => i.status === FILE_STATUSES.DONE);

  return {
    items,
    isRunning,
    counts,
    isComplete,
    hasFailures,
    doneItems,
    initQueue,
    restoreFromDraft,
    retryFailed,
    retryOne,
    updateResumeInGrid,
    updateTemplateForItem,
    removeItem,
    abort,
    reset,
  };
}
