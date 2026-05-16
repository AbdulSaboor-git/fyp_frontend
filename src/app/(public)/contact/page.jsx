"use client";

import { useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  Github,
  Linkedin,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { PrimaryButton } from "@/components/ui/components";
import { InputField } from "@/components/ui/components";

const CONTACT_REASONS = [
  "Bug report",
  "Feature request",
  "General feedback",
  "Partnership",
  "Other",
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    reason: "General feedback",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    // Simulate submission — wire up to your backend when ready
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSubmitted(true);
  };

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
          className="absolute top-0 left-0 w-[500px] h-[300px] opacity-10 blur-3xl pointer-events-none"
          style={{
            background: "radial-gradient(ellipse, #0ea5e9 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 ">
          <AutoBreadcrumb />
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 max-w-xl"
          >
            <div className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 text-sky-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5 uppercase tracking-wide">
              <Mail className="w-3.5 h-3.5" /> Contact Us
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              Got feedback?{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(135deg, #0ea5e9, #7c3aed)",
                }}
              >
                We want it.
              </span>
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed">
              Found a bug, have a feature idea, or just want to say hi — we read
              every message.
            </p>
          </Motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
        {/* Left: info */}
        <Motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-8"
        >
          {/* <div>
            <h2 className="font-bold text-gray-900 text-lg mb-3">
              Other ways to reach us
            </h2>
            <div className="space-y-3">
              <a
                href="mailto:hello@resumeai.app"
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-purple-600 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center group-hover:bg-violet-100 transition-colors">
                  <Mail className="w-4 h-4 text-violet-600" />
                </div>
                hello@resumeai.app
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-purple-600 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                  <Github className="w-4 h-4 text-gray-700" />
                </div>
                GitHub — open issues there too
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-purple-600 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <Linkedin className="w-4 h-4 text-blue-600" />
                </div>
                LinkedIn
              </a>
            </div>
          </div> */}
          <div className="bg-violet-50 border border-violet-100 rounded-2xl p-5">
            <MessageSquare className="w-6 h-6 text-violet-600 mb-2" />
            <p className="text-sm text-gray-700 font-semibold mb-1">
              Response time
            </p>
            <p className="text-sm text-gray-500">
              We typically respond within 1–2 business days. For bugs, include
              steps to reproduce and your browser/device.
            </p>
          </div>
        </Motion.div>

        {/* Right: form */}
        <Motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3"
        >
          {submitted ? (
            <Motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center"
            >
              <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Message sent!
              </h3>
              <p className="text-gray-500 text-sm">
                Thanks for reaching out. We'll get back to you soon.
              </p>
            </Motion.div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Your name"
                  placeholder="Ada Lovelace"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <InputField
                  label="Email address"
                  type="email"
                  placeholder="abc@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Reason
                </label>
                <select
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-600/20 focus:border-purple-500 rounded-xl text-sm text-gray-700 outline-none bg-white transition-all"
                >
                  {CONTACT_REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Message
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Tell us what's on your mind..."
                  rows={5}
                  className="w-full px-4 py-3 border-2 border-purple-600/20 focus:border-purple-500 rounded-xl text-sm text-gray-700 outline-none bg-white transition-all resize-none"
                />
              </div>

              <PrimaryButton
                onClick={handleSubmit}
                disabled={loading || !form.name || !form.email || !form.message}
                className="py-3 w-full"
              >
                <span className="flex items-center justify-center gap-2">
                  {loading ? (
                    "Sending..."
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Send Message
                    </>
                  )}
                </span>
              </PrimaryButton>
            </div>
          )}
        </Motion.div>
      </div>
    </div>
  );
}
