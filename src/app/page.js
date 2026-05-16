"use client";

import React, { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Star,
  Upload,
  Brain,
  Target,
  Download,
  Sparkles,
} from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/components";
import { TOOLS, TOOLS_COUNT } from "@/lib/toolsRegistry";
import ToolCard from "@/components/ui/toolsCard";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload Your Resume",
    description:
      "Drop your existing resume in PDF or DOCX, or start building one from scratch using our guided editor.",
    icon: Upload,
    color: "#7c3aed",
  },
  {
    step: "02",
    title: "Choose Your Tool",
    description: `Pick from ${TOOLS_COUNT} AI-powered tools - optimize for a job, check ATS score, rewrite sections, or generate a cover letter.`,
    icon: Brain,
    color: "#0ea5e9",
  },
  {
    step: "03",
    title: "Review AI Output",
    description:
      "See exactly what changed with before/after diffs. Accept, reject, or tweak every suggestion - you stay in control.",
    icon: Target,
    color: "#ec4899",
  },
  {
    step: "04",
    title: "Export & Apply",
    description:
      "Download your polished resume as a PDF with professional templates. Apply confidently to more roles, faster.",
    icon: Download,
    color: "#3C9E3A",
  },
];

const TESTIMONIALS = [
  {
    name: "Aisha Malik",
    role: "Software Engineer",
    content:
      "The ATS Score Checker told me exactly why I wasn't getting callbacks. Fixed the keywords, got 4 interview calls the next week.",
    rating: 5,
  },
  {
    name: "Rahul Verma",
    role: "Product Manager",
    content:
      "Bulk parsing saved me hours. I uploaded 5 old resumes and had them all reformatted in under 3 minutes.",
    rating: 5,
  },
  {
    name: "Sara Ahmed",
    role: "Marketing Lead",
    content:
      "The Section Rewriter turned my bland bullet points into quantified achievements. My resume actually looks impressive now.",
    rating: 5,
  },
];

const FAQS = [
  {
    question: "Do I need to create an account to use the tools?",
    answer:
      "No - you can try any tool free for up to 5 uses per tool without signing up. Create a free account to get 20 uses per month per tool and to save your resumes.",
  },
  {
    question: "What file formats are supported?",
    answer:
      "You can upload resumes in PDF or DOCX format. The Resume Parser also handles less structured formats. All exports are available as PDF with professional templates.",
  },
  {
    question: "How does the ATS Score Checker work?",
    answer:
      "Paste your resume text and a job description. Our AI analyses keyword overlap, formatting compliance, and section completeness, then gives you a score with specific recommendations.",
  },
  {
    question: "Can I parse multiple resumes at once?",
    answer:
      "Yes. The Resume Parser supports bulk mode - upload up to 5 resumes at once. Each is parsed, structured, and can be edited individually before export.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Your uploaded resumes are used only to process your request and are not shared with third parties. You can delete your account and all associated data at any time.",
  },
];

function FAQItem({ question, answer, index }) {
  const [open, setOpen] = useState(false);
  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-sm text-gray-900 pr-4">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
              {answer}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </Motion.div>
  );
}

export default function HomePage() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-white border-b border-gray-100">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,1) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full opacity-15 blur-3xl pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, #7c3aed 0%, #0ea5e9 50%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-full mb-6 uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" /> AI-powered career tools -
                free to try
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-[1.07] mb-5">
                Your resume,{" "}
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                  }}
                >
                  job-ready
                </span>{" "}
                in minutes
              </h1>
              <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-8 max-w-2xl mx-auto">
                Parse, optimize, score, and tailor your resume with AI. From ATS
                checks to cover letters - everything in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <PrimaryButton
                  onClick={() => router.push("/tools")}
                  className="py-3 px-7 text-base flex items-center justify-center"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Explore All Tools
                  </span>
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => router.push("/tools/optimize-resume")}
                  className="py-3 px-7 text-base text-purple-600 border-purple-600"
                >
                  Optimize My Resume
                </SecondaryButton>
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
                {/* <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-500" /> No credit card
                  needed
                </span> */}
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-500" /> No watermarks
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-500" /> 5 free uses per
                  tool without an account
                </span>
              </div>
            </Motion.div>
          </div>
        </div>
        <div className="border-t border-gray-100 bg-gray-50/60">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: "9", label: "Tools Available" },
              { value: "5", label: "Free Uses / Tool" },
              { value: "PDF", label: "Export Format" },
              { value: "AI", label: "Powered Analysis" },
            ].map((s, i) => (
              <Motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <div className="text-2xl font-black text-purple-600">
                  {s.value}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TOOLS GRID */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              Every tool you need to land the job
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              From parsing to interview prep - all powered by AI, all in one
              suite.
            </p>
          </Motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {TOOLS.slice(0, 6).map((tool, i) => (
              <ToolCard key={tool.id} tool={tool} index={i} />
            ))}
          </div>
          <Motion.div
            initial={{ opacity: 1 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="absolute inset-x-0 pb-6 -bottom-6 h-[430px] flex items-end justify-center bg-gradient-to-t from-gray-50 via-gray-50/10 from-20% ">
              <PrimaryButton
                onClick={() => router.push("/tools")}
                className="py-3 px-8 max-w-max "
              >
                <span className="flex items-center gap-2">
                  View All Tools <ArrowRight className="w-4 h-4" />
                </span>
              </PrimaryButton>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 sm:py-20 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              How it works
            </h2>
            <p className="text-gray-500 text-lg">
              From upload to application - four simple steps.
            </p>
          </Motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative">
            <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-violet-200 via-sky-200 to-green-200 pointer-events-none" />
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative flex flex-col items-center text-center"
                >
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-sm relative z-10"
                    style={{ backgroundColor: step.color + "18" }}
                  >
                    <Icon className="w-9 h-9" style={{ color: step.color }} />
                  </div>
                  <div
                    className="text-xs font-bold uppercase tracking-widest mb-1"
                    style={{ color: step.color }}
                  >
                    Step {step.step}
                  </div>
                  <h3 className="font-bold text-gray-900 text-base mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
                    {step.description}
                  </p>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {/* <section className="py-16 sm:py-20 bg-gradient-to-br from-violet-50 via-white to-sky-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              Real results from real users
            </h2>
            <p className="text-gray-500 text-lg">
              Job seekers who went from invisible to hired.
            </p>
          </Motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <Motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star
                      key={j}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mb-4">
                  &ldquo;{t.content}&rdquo;
                </p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {t.name}
                    </div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </Motion.div>
            ))}
          </div>
        </div>
      </section> */}

      {/* FAQ */}
      <section className="py-16 sm:py-20 bg-white border-t border-gray-100">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              Common questions
            </h2>
            <p className="text-gray-500">Quick answers before you dive in.</p>
          </Motion.div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <FAQItem key={i} {...faq} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-16 sm:py-20"
        style={{
          background: "linear-gradient(135deg, #7c3aed 0%, #0ea5e9 100%)",
        }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-5"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              Your next job starts with a better resume
            </h2>
            <p className="text-white/85 text-lg max-w-xl mx-auto">
              Try any tool free - no account needed.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={() => router.push("/tools")}
                className="bg-white text-purple-700 font-bold px-8 py-3 rounded-xl hover:bg-purple-50 transition-colors text-base"
              >
                Start for Free
              </button>
              <button
                onClick={() => router.push("/register")}
                className="bg-white/15 text-white font-semibold px-8 py-3 rounded-xl border border-white/30 hover:bg-white/25 transition-colors text-base"
              >
                Create Account
              </button>
            </div>
          </Motion.div>
        </div>
      </section>
    </div>
  );
}
