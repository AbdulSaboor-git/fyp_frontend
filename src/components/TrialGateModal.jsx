"use client";

// =============================================================================
// TrialGateModal.jsx — Shown when a guest hits the 5-use limit on any tool
//
// Props:
//   toolName  (string)  — e.g. "Cover Letter Generator"
//   onClose   (fn)      — called when backdrop clicked (does NOT unblock tool)
//
// The modal hard-blocks the tool. The only exit is navigating to login/register.
// =============================================================================

import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Lock, Sparkles, ArrowRight, X, Zap, Star } from "lucide-react";
import { TOOLS_COUNT } from "@/lib/toolsRegistry";

export default function TrialGateModal({ toolName, onClose }) {
  const router = useRouter();

  const handleLogin = () => router.push("/login");
  const handleRegister = () => router.push("/register");

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop — clicking it calls onClose but does NOT unblock the tool */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 8 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient header */}
        <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 px-6 pt-8 pb-6 text-white overflow-hidden">
          {/* decorative blobs */}
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 blur-xl" />

          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-purple-200 text-xs font-semibold uppercase tracking-wider mb-0.5">
                  Free trial limit reached
                </p>
                <h2 className="font-bold text-lg leading-snug">
                  You've used {toolName || "this tool"} 5 times
                </h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/20 transition-colors mt-0.5 shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Usage bar */}
          <div className="relative mt-5">
            <div className="flex justify-between text-xs text-purple-200 mb-1.5">
              <span>Free uses</span>
              <span>5 / 5 used</span>
            </div>
            <div className="h-2 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full w-full rounded-full bg-white/70" />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-gray-600 text-sm leading-relaxed mb-5">
            Create a free account to keep going — no credit card required. Free
            accounts get{" "}
            <span className="font-semibold text-gray-800">
              20 uses per tool
            </span>{" "}
            each month.
          </p>

          {/* Perks */}
          <ul className="space-y-2.5 mb-6">
            {[
              {
                icon: Zap,
                text: "20 free uses per tool / month",
                color: "#7c3aed",
              },
              {
                icon: Star,
                text: "Save & export your results anytime",
                color: "#0ea5e9",
              },
              {
                icon: Sparkles,
                text: `Access all ${TOOLS_COUNT} AI-powered tools`,
                color: "#f59e0b",
              },
            ].map(({ icon: Icon, text, color }) => (
              <li
                key={text}
                className="flex items-center gap-2.5 text-sm text-gray-700"
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: color + "18" }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color }} />
                </div>
                {text}
              </li>
            ))}
          </ul>

          {/* CTAs */}
          <div className="space-y-3">
            <button
              onClick={handleRegister}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-bold hover:from-violet-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-200"
            >
              Create free account
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogin}
              className="w-full py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              Log in to existing account
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            No credit card required · Cancel anytime
          </p>
        </div>
      </Motion.div>
    </Motion.div>
  );
}
