"use client";

import { useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { PrimaryButton, InputField, Alert } from "@/components/ui/components";
import { apiFetch, extractErrorMessage } from "@/lib/api";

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
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setErrorMsg("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setErrorMsg("Please fill out your name, email, and message.");
      return;
    }
    if (form.message.trim().length < 10) {
      setErrorMsg("Please write at least 10 characters in your message.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          reason: form.reason,
          message: form.message.trim(),
        }),
      });

      if (!res.ok) {
        const msg = await extractErrorMessage(
          res,
          "Could not send your message. Please try again.",
        );
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      toast.success("Message sent! We'll get back to you soon.");
      setSubmitted(true);
      setForm({ name: "", email: "", reason: "General feedback", message: "" });
    } catch {
      const msg =
        "Unable to connect to the server. You can also email mail.resumeai@gmail.com directly.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Hero */}
      <div className="relative bg-white border-b border-gray-200/80 overflow-hidden">
        <div className="relative max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <AutoBreadcrumb />
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 max-w-xl"
          >
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
              Contact Us
            </p>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              Got feedback?{" "}
              <span className="text-purple-700">We want it.</span>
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
          className="lg:col-span-2 space-y-6"
        >
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h2 className="font-bold text-gray-900 text-base mb-3">
              Direct email
            </h2>
            <a
              href="mailto:mail.resumeai@gmail.com"
              className="flex items-center gap-3 text-sm text-gray-700 hover:text-purple-600 transition-colors group"
            >
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center group-hover:bg-purple-100 transition-colors shrink-0">
                <Mail className="w-4 h-4 text-purple-600" />
              </div>
              <span className="font-medium break-all">mail.resumeai@gmail.com</span>
            </a>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <MessageSquare className="w-5 h-5 text-gray-700 mb-2" />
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
              className="bg-white rounded-2xl border border-gray-200 shadow-xs p-10 text-center space-y-4"
            >
              <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto" />
              <h3 className="text-xl font-black text-gray-900">
                Message sent!
              </h3>
              <p className="text-gray-500 text-sm">
                Thanks for reaching out. We&apos;ll reply to your email soon.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-sm font-semibold text-purple-600 hover:text-purple-700"
              >
                Send another message
              </button>
            </Motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 sm:p-8 space-y-5"
            >
              {errorMsg && (
                <Alert
                  type="error"
                  message={errorMsg}
                  icon={<AlertCircle className="w-4 h-4 shrink-0" />}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Your name"
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (errorMsg) setErrorMsg("");
                  }}
                  required
                  disabled={loading}
                />
                <InputField
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (errorMsg) setErrorMsg("");
                  }}
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Reason
                </label>
                <select
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  disabled={loading}
                  className="w-full px-4 py-3 border-2 border-purple-600/20 focus:border-purple-500 rounded-xl text-sm text-gray-900 outline-none bg-white transition-all"
                >
                  {CONTACT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Message
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Tell us what's on your mind..."
                  rows={5}
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 border-2 border-purple-600/20 focus:border-purple-500 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-white transition-all resize-none"
                />
              </div>

              <PrimaryButton
                type="submit"
                loading={loading}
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
            </form>
          )}
        </Motion.div>
      </div>
    </div>
  );
}
