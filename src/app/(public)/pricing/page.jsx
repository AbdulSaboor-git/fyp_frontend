"use client";

import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Check, Sparkles, ChevronDown, Zap } from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { PrimaryButton } from "@/components/ui/components";
import { TOOLS_COUNT } from "@/lib/toolsRegistry";

const PLANS = [
  {
    name: "Guest",
    price: { monthly: "Free", yearly: "Free" },
    description: "No account needed. Just use the tools.",
    highlighted: false,
    cta: "Try a Tool Now",
    href: "/tools",
    features: [
      `5 uses per tool (all ${TOOLS_COUNT} tools)`,
      "Resume Parser — single mode",
      "PDF export",
      "No account required",
    ],
    missing: [
      "Save resumes to your account",
      "Bulk resume parsing",
      "Usage history",
    ],
  },
  {
    name: "Free Account",
    price: { monthly: "Free", yearly: "Free" },
    description: "Create an account to save your work.",
    highlighted: false,
    cta: "Create Free Account",
    href: "/register",
    features: [
      "20 uses per tool / month",
      `All ${TOOLS_COUNT} tools`,
      "Resume Parser — single & bulk (up to 5)",
      "Save resumes to your account",
      "Usage history",
      "PDF export with templates",
    ],
    missing: [],
  },
  {
    name: "Pro",
    price: { monthly: "$12", yearly: "$8" },
    period: "/ month",
    description: "For serious job seekers applying at scale.",
    highlighted: true,
    cta: "Coming Soon",
    href: "/register",
    features: [
      "Unlimited uses on all tools",
      "Priority AI processing",
      "Advanced ATS analytics",
      "Bulk parsing up to 20 files",
      "Early access to new tools",
      "Priority support",
    ],
    missing: [],
  },
];

const FAQS = [
  {
    question: "Is the free plan actually free?",
    answer:
      "Yes. The free account gives you 20 uses per tool per month at zero cost. No credit card, no trial period, no hidden limits.",
  },
  {
    question: "What counts as one 'use'?",
    answer:
      "One use is one successful run of a tool — one resume parsed, one optimization, one ATS check, etc. You get 20 per tool per month on the free plan.",
  },
  {
    question: "When is the Pro plan launching?",
    answer:
      "Pro is not available yet. Sign up for a free account and you'll be notified when it launches.",
  },
  {
    question: "Do guest uses reset monthly?",
    answer:
      "Guest uses (5 per tool) do not reset — they're a one-time trial. Create a free account for 20 uses per tool each month.",
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [billingYearly, setBillingYearly] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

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
          className="absolute top-0 right-1/4 w-[500px] h-[300px] opacity-10 blur-3xl pointer-events-none"
          style={{
            background: "radial-gradient(ellipse, #7c3aed 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8  text-center">
          <AutoBreadcrumb />
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5 uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> Simple, transparent pricing
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              Start free.{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(135deg, #7c3aed, #0ea5e9)",
                }}
              >
                Stay free.
              </span>
            </h1>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              No credit card. No trial. All {TOOLS_COUNT} tools available on the
              free plan.
            </p>

            {/* Billing toggle — visible when pro launches */}
            <div className="mt-8 flex items-center justify-center gap-3">
              <span
                className={`text-sm font-semibold ${!billingYearly ? "text-gray-900" : "text-gray-400"}`}
              >
                Monthly
              </span>
              <button
                onClick={() => setBillingYearly(!billingYearly)}
                className={`relative w-12 h-6 rounded-full transition-colors ${billingYearly ? "bg-purple-600" : "bg-gray-200"}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${billingYearly ? "translate-x-6" : ""}`}
                />
              </button>
              <span
                className={`text-sm font-semibold ${billingYearly ? "text-gray-900" : "text-gray-400"}`}
              >
                Yearly{" "}
                <span className="text-green-600 text-xs font-bold ml-1">
                  -33%
                </span>
              </span>
            </div>
          </Motion.div>
        </div>
      </div>

      {/* Plans */}
      <section className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-start">
            {PLANS.map((plan, i) => (
              <Motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl p-6 sm:p-7 ${
                  plan.highlighted
                    ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-xl shadow-violet-200"
                    : "bg-white border border-gray-100 shadow-sm"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-gray-900 text-xs font-black px-4 py-1 rounded-full whitespace-nowrap uppercase tracking-wide">
                    Coming Soon
                  </div>
                )}
                <h3
                  className={`text-lg font-black mb-1 ${plan.highlighted ? "text-white" : "text-gray-900"}`}
                >
                  {plan.name}
                </h3>
                <p
                  className={`text-sm mb-4 ${plan.highlighted ? "text-white/75" : "text-gray-500"}`}
                >
                  {plan.description}
                </p>

                <div className="mb-6">
                  <span
                    className={`text-4xl font-black ${plan.highlighted ? "text-white" : "text-gray-900"}`}
                  >
                    {billingYearly ? plan.price.yearly : plan.price.monthly}
                  </span>
                  {plan.period && (
                    <span
                      className={`text-sm ml-1 ${plan.highlighted ? "text-white/70" : "text-gray-500"}`}
                    >
                      {plan.period}
                    </span>
                  )}
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? "text-white" : "text-green-500"}`}
                      />
                      <span
                        className={`text-sm ${plan.highlighted ? "text-white/90" : "text-gray-700"}`}
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                  {plan.missing.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 opacity-40">
                      <span className="w-4 h-4 mt-0.5 flex-shrink-0 text-center text-xs leading-4">
                        —
                      </span>
                      <span
                        className={`text-sm ${plan.highlighted ? "text-white/60" : "text-gray-400"}`}
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => router.push(plan.href)}
                  disabled={plan.cta === "Coming Soon"}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${
                    plan.highlighted
                      ? "bg-white text-violet-600 hover:bg-violet-50 disabled:opacity-60 disabled:cursor-not-allowed"
                      : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                >
                  {plan.cta}
                </button>
              </Motion.div>
            ))}
          </div>

          <Motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-sm text-gray-400 mt-8"
          >
            All plans include access to all {TOOLS_COUNT} tools. No hidden fees.
          </Motion.p>
        </div>
      </section>

      {/* Feature comparison note */}
      <section className="py-10 sm:py-14 bg-white border-y border-gray-100">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Zap className="w-8 h-8 text-purple-500 mx-auto mb-3" />
            <h2 className="text-xl font-black text-gray-900 mb-2">
              Not sure? Just try it.
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed max-w-md mx-auto">
              No account needed to start. Pick any tool from the tools hub and
              get 5 free uses immediately. Upgrade to a free account when you
              want to save your work.
            </p>
            <div className="mt-6">
              <PrimaryButton
                onClick={() => router.push("/tools")}
                className="py-3 px-8 mx-auto"
              >
                Browse All Tools
              </PrimaryButton>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">
              Pricing FAQ
            </h2>
          </Motion.div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <Motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-sm text-gray-900 pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === i && (
                  <Motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  </Motion.div>
                )}
              </Motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
