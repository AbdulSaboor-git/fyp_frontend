"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ArrowRight, UserPlus } from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { useAuth } from "@/context/AuthProvider";
import {
  TOOLS,
  CATEGORIES,
  STATUS_CONFIG,
  AVAILABLE_TOOLS_COUNT,
} from "@/lib/toolsRegistry";
import ToolCard from "@/components/ui/toolsCard";

// =============================================================================
// Main Page
// =============================================================================
export default function ToolsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = TOOLS.filter(
    (t) => activeCategory === "all" || t.category === activeCategory,
  );
  const sorted = [...filtered].sort((a, b) => {
    const statusOrder = { available: 0, beta: 1, "coming-soon": 2 };
    return statusOrder[a.status] - statusOrder[b.status];
  });

  const availableCount = AVAILABLE_TOOLS_COUNT;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-gray-200/80 bg-white">

        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 text-center">
          <AutoBreadcrumb />

          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
              {availableCount} tools available
            </p>

            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-none mb-4">
              Your career,{" "}
              <span className="text-purple-700">accelerated</span>
            </h1>

            <p className="text-gray-500 text-lg max-w-xl mx-auto leading-relaxed">
              A suite of AI-powered tools to build, parse, optimise, and tailor
              your resume for every opportunity.
            </p>

            {/* Guest trial banner */}
            {!user && (
              <Motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 inline-flex flex-col sm:flex-row items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-5 py-3"
              >
                <span className="text-sm text-gray-700 font-medium">
                  Try any tool free — 5 uses per tool, no sign-up needed
                </span>
                <button
                  onClick={() => router.push("/register")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 px-3 py-1.5 rounded-lg transition-colors shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Get 20/month free
                </button>
              </Motion.div>
            )}
          </Motion.div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Category filter */}
        <Motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex items-center gap-2 mb-8 flex-wrap"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                activeCategory === cat.id
                  ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-gray-900"
              }`}
            >
              {cat.label}
              {cat.id !== "all" && (
                <span
                  className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                    activeCategory === cat.id
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {TOOLS.filter((t) => t.category === cat.id).length}
                </span>
              )}
            </button>
          ))}

          <span className="ml-auto text-xs text-gray-400 font-medium hidden sm:block">
            {filtered.length} tool{filtered.length !== 1 ? "s" : ""}
          </span>
        </Motion.div>

        {/* Tools grid */}
        <AnimatePresence mode="wait">
          <Motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {sorted.map((tool, idx) => (
              <ToolCard key={tool.id} tool={tool} index={idx} />
            ))}
          </Motion.div>
        </AnimatePresence>

        <Motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-gray-400 mt-12"
        >
          More tools shipping soon. Built for job seekers, recruiters, and
          career coaches.
        </Motion.p>
      </div>
    </div>
  );
}
