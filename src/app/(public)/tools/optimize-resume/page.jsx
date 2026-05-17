"use client";

// =============================================================================
// page.jsx  — Root entry point for /tools/optimize-resume
//
// Smart redirect based on stored state:
//   • Has results  → /results
//   • Has submitted resume (was mid-processing) → /review (safer to re-review)
//   • Has parsed resume only → /review
//   • Nothing → /setup (the default landing)
//
// This means a user who accidentally closes mid-flow will land back at the
// most logical recovery point rather than losing all their work.
// =============================================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useOptimizeStore } from "./_hooks/useOptimizeStore";

export default function OptimizeResumePage() {
  const router = useRouter();
  const { hasResume, hasResults } = useOptimizeStore();

  useEffect(() => {
    if (hasResults) {
      router.replace("/tools/optimize-resume/results");
    } else if (hasResume) {
      router.replace("/tools/optimize-resume/review");
    } else {
      router.replace("/tools/optimize-resume/setup");
    }
  }, [hasResume, hasResults, router]);

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
    </div>
  );
}
