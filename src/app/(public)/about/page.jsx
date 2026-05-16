"use client";

import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Target,
  Users,
  Shield,
  Zap,
  Heart,
  FileText,
  BarChart3,
  Wand2,
  ArrowRight,
} from "lucide-react";
import { PrimaryButton } from "@/components/ui/components";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { TOOLS, TOOLS_COUNT } from "@/lib/toolsRegistry";

const VALUES = [
  {
    icon: Target,
    title: "Built for real job seekers",
    description:
      "Every tool was designed around the actual frustrations of applying for jobs — not theoretical use cases.",
    color: "#7c3aed",
  },
  {
    icon: Shield,
    title: "Honest about what AI can do",
    description:
      "AI helps you write better, not lie better. Our tools improve clarity and relevance — your experience stays yours.",
    color: "#0ea5e9",
  },
  {
    icon: Zap,
    title: "Speed without sacrificing quality",
    description:
      "You shouldn't spend hours reformatting a resume. We automate the tedious parts so you can focus on the right parts.",
    color: "#f59e0b",
  },
  {
    icon: Heart,
    title: "Free first, always",
    description:
      "Every tool is accessible without an account. We believe you should see value before we ask anything from you.",
    color: "#ec4899",
  },
];

export default function AboutPage() {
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
          className="absolute top-0 right-0 w-[500px] h-[300px] opacity-10 blur-3xl pointer-events-none"
          style={{
            background: "radial-gradient(ellipse, #7c3aed 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8  ">
          <AutoBreadcrumb />
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5 uppercase tracking-wide">
              <Users className="w-3.5 h-3.5" /> About Resume AI
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              We built the tools we{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                }}
              >
                wished existed
              </span>
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed max-w-xl">
              Resume AI is a suite of AI-powered tools for job seekers — built
              to take the friction out of resume writing, optimization, and job
              matching.
            </p>
          </Motion.div>
        </div>
      </div>

      {/* Story */}
      <section className="py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-6 tracking-tight">
              Why we built this
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-[15px]">
              <p>
                Most resume tools are glorified text editors. You still have to
                figure out why you're not getting callbacks, why ATS systems
                reject you, and how to tailor your resume for every job posting.
              </p>
              <p>
                Resume AI started as a final-year project to solve that. We
                wanted a platform where AI does the heavy lifting — parsing,
                scoring, rewriting, and optimizing — while you stay in full
                control of the output.
              </p>
              <p>
                Today it's a full suite of {TOOLS_COUNT} tools covering every
                step from raw resume upload to interview preparation. All free
                to try, no account required.
              </p>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-20 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              What we believe in
            </h2>
            <p className="text-gray-500 text-lg">
              The principles behind how we build.
            </p>
          </Motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: v.color + "18" }}
                  >
                    <Icon className="w-6 h-6" style={{ color: v.color }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-base mb-1.5">
                      {v.title}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {v.description}
                    </p>
                  </div>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tools built */}
      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
              What we've built so far
            </h2>
            <p className="text-gray-500 text-lg">
              {TOOLS_COUNT} tools in the suite and growing.
            </p>
          </Motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {TOOLS.map((t, i) => {
              const Icon = t.icon;
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-3 shadow-sm"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: t.accent + "18" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: t.accent }} />
                  </div>
                  <span className="font-semibold text-gray-800 text-sm">
                    {t.name}
                  </span>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 sm:py-16 bg-white border-t border-gray-100">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">
              Ready to try it?
            </h2>
            <p className="text-gray-500 mb-6">
              No account needed. Jump straight into any tool.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <PrimaryButton
                onClick={() => router.push("/tools")}
                className="py-3 px-7 flex justify-center"
              >
                <span className="flex items-center gap-2">
                  Explore Tools <ArrowRight className="w-4 h-4" />
                </span>
              </PrimaryButton>
              <button
                onClick={() => router.push("/contact")}
                className="py-3 px-7 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors text-sm"
              >
                Get in Touch
              </button>
            </div>
          </Motion.div>
        </div>
      </section>
    </div>
  );
}
