"use client";

// =============================================================================
// ToolUsageBadge.jsx — Shows guest remaining uses or logged-in status
//
// Props:
//   usesLeft   (number | Infinity)
//   GUEST_LIMIT (number)
//   className  (string, optional)
// =============================================================================

import { useAuth } from "@/context/AuthProvider";
import { Gauge, CheckCircle2 } from "lucide-react";

export default function ToolUsageBadge({ usesLeft, GUEST_LIMIT, className = "" }) {
  const { user } = useAuth();

  if (user) {
    return (
      <div className={`inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5" />
        Unlimited access
      </div>
    );
  }

  const pct = usesLeft / GUEST_LIMIT;
  const color =
    usesLeft === 0
      ? { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", icon: "text-red-500" }
      : usesLeft <= 2
      ? { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", icon: "text-amber-500" }
      : { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", icon: "text-violet-500" };

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${color.bg} ${color.border} ${color.text} border px-2.5 py-1 rounded-full ${className}`}
    >
      <Gauge className={`w-3.5 h-3.5 ${color.icon}`} />
      {usesLeft === 0
        ? "Trial limit reached — sign up to continue"
        : `${usesLeft} free use${usesLeft !== 1 ? "s" : ""} left`}
    </div>
  );
}
