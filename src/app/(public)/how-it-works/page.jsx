"use client";

import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Upload,
  Brain,
  Target,
  Download,
  FileText,
  Zap,
  BarChart3,
  Wand2,
  SlidersHorizontal,
  Sparkles,
  MessageSquareText,
  GitCompareArrows,
  SearchCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { PrimaryButton } from "@/components/ui/components";
import {
  TOOLS,
  CATEGORIES,
  STATUS_CONFIG,
  AVAILABLE_TOOLS_COUNT,
} from "@/lib/toolsRegistry";

const STEPS = [
  {
    number: "01",
    title: "Upload or build your resume",
    description:
      "Start by uploading an existing resume (PDF or DOCX) or use the Resume Builder to create one from scratch. Your resume is the foundation — every other tool works from it.",
    icon: Upload,
    color: "#7c3aed",
    tip: "Don't have a resume yet? The Resume Builder walks you through each section with guidance.",
  },
  {
    number: "02",
    title: "Pick the right tool for your goal",
    description:
      "Each tool solves a different problem. Need to check your ATS compatibility? Use the ATS Score Checker. Applying to a specific job? Use the Resume Optimizer with the job description.",
    icon: Brain,
    color: "#0ea5e9",
    tip: "You can use multiple tools on the same resume — most job seekers run the ATS checker first, then optimize.",
  },
  {
    number: "03",
    title: "Review every AI suggestion",
    description:
      "AI does the first pass — but you review the output. The Resume Optimizer shows a before/after diff. The Section Rewriter gives you multiple rewrites to choose from. Nothing is applied without your approval.",
    icon: Target,
    color: "#ec4899",
    tip: "Always read the suggestions — the AI knows keywords and structure, but you know your actual experience.",
  },
  {
    number: "04",
    title: "Export and apply",
    description:
      "Once you're satisfied, export your resume as a PDF using one of our professional templates. The output is clean, ATS-parseable, and ready to submit directly to job applications.",
    icon: Download,
    color: "#3C9E3A",
    tip: "Use the ATS Score Checker on your final version to confirm the score before applying.",
  },
];

export default function HowItWorksPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Hero */}
      <div className="relative bg-white border-b border-gray-100 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div
          className="absolute top-0 right-0 w-[600px] h-[300px] opacity-10 blur-3xl pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, #0ea5e9 0%, #7c3aed 40%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 ">
          <AutoBreadcrumb />
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 text-sky-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5 uppercase tracking-wide">
              <CheckCircle2 className="w-3.5 h-3.5" /> How It Works
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              From upload to{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                }}
              >
                offer letter
              </span>
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed max-w-xl">
              A practical guide to using Resume AI — what each tool does, when
              to use it, and how to get the most out of the suite.
            </p>
          </Motion.div>
        </div>
      </div>

      {/* Main steps */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              The four-step process
            </h2>
            <p className="text-gray-500 text-lg">
              Most users follow this path from start to applied.
            </p>
          </Motion.div>

          <div className="space-y-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 flex gap-5 sm:gap-7"
                >
                  <div className="flex-shrink-0">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: step.color + "18" }}
                    >
                      <Icon className="w-7 h-7" style={{ color: step.color }} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-xs font-black uppercase tracking-widest mb-1.5"
                      style={{ color: step.color }}
                    >
                      Step {step.number}
                    </div>
                    <h3 className="text-lg font-black text-gray-900 mb-2 leading-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed mb-3">
                      {step.description}
                    </p>
                    <div className="flex items-start gap-2 bg-gray-50 rounded-xl px-4 py-3">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex-shrink-0 mt-0.5">
                        Tip
                      </span>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {step.tip}
                      </p>
                    </div>
                  </div>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tool-by-tool guide */}
      <section className="py-16 sm:py-20 bg-white border-y border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              Which tool should I use?
            </h2>
            <p className="text-gray-500 text-lg">
              A quick reference for when to reach for each tool.
            </p>
          </Motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TOOLS.map((tool, i) => {
              const Icon = tool.icon;
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => router.push(tool.href)}
                  className="group bg-white border border-gray-100 rounded-2xl p-5 flex gap-4 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                    style={{ backgroundColor: tool.accent + "18" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: tool.accent }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 text-sm">
                        {tool.name}
                      </h3>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" />
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {tool.when}
                    </p>
                  </div>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 sm:py-16 bg-[#fafafa]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">
              Ready to start?
            </h2>
            <p className="text-gray-500 mb-6 text-sm">
              No account needed. Jump straight in.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <PrimaryButton
                onClick={() => router.push("/tools")}
                className="py-3 px-8"
              >
                <span className="flex items-center gap-2">
                  Open Tools Hub <ArrowRight className="w-4 h-4" />
                </span>
              </PrimaryButton>
              <button
                onClick={() => router.push("/register")}
                className="py-3 px-8 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors text-sm"
              >
                Create Free Account
              </button>
            </div>
          </Motion.div>
        </div>
      </section>
    </div>
  );
}
