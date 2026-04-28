"use client";

// =============================================================================
// useToolGate.js — Per-tool usage gate for guests
//
// Tracks how many times a guest (unauthenticated) user has triggered a tool.
// Logged-in users bypass the gate entirely (plan limits handled server-side).
//
// Storage key: "resumeai-tool-uses" → { toolId: count, ... }
// Guest limit: GUEST_LIMIT (5)
//
// Returns:
//   { gateBlocked, checkGate, usesLeft, useCount }
//
//   checkGate() → call before each tool submission.
//     - If user is logged in: returns true (always allowed).
//     - If guest and under limit: increments count, returns true.
//     - If guest and at/over limit: sets gateBlocked=true, returns false.
//
// =============================================================================

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/context/AuthProvider";

const GUEST_LIMIT = 5;
const STORAGE_KEY = "resumeai-tool-uses";

function getUsesMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function setUsesMap(map) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // localStorage blocked (private browsing edge case) — fail silently
  }
}

export function useToolGate(toolId) {
  const { user, loading: authLoading } = useAuth();
  const [gateBlocked, setGateBlocked] = useState(false);
  const [useCount, setUseCount] = useState(0);

  // Hydrate count on mount
  useEffect(() => {
    if (!authLoading && !user) {
      const map = getUsesMap();
      setUseCount(map[toolId] || 0);
    }
  }, [toolId, user, authLoading]);

  /**
   * Call this BEFORE executing a tool action.
   * Returns true  → proceed with the action.
   * Returns false → gate is blocked; TrialGateModal will show.
   */
  const checkGate = useCallback(() => {
    // Logged-in users always pass
    if (user) return true;

    const map = getUsesMap();
    const current = map[toolId] || 0;

    if (current >= GUEST_LIMIT) {
      setGateBlocked(true);
      return false;
    }

    // Increment
    const updated = { ...map, [toolId]: current + 1 };
    setUsesMap(updated);
    setUseCount(current + 1);
    return true;
  }, [toolId, user]);

  const closeGate = useCallback(() => setGateBlocked(false), []);

  const usesLeft = user ? Infinity : Math.max(0, GUEST_LIMIT - useCount);

  return { gateBlocked, checkGate, closeGate, usesLeft, useCount, GUEST_LIMIT };
}
