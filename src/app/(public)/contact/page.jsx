"use client";

import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { toast } from "react-toastify";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { PrimaryButton, InputField, Alert } from "@/components/ui/components";
import { apiFetch, extractErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";

const CONTACT_REASONS = [
  "Bug report",
  "Feature request",
  "General feedback",
  "Partnership",
  "Other",
];

export default function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    reason: "General feedback",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Pre-fill name and email for logged-in users without overwriting manual edits
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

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
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        reason: "General feedback",
        message: "",
      });
    } catch {
      const msg =
        "Unable to connect to the server. Please check your connection and try again.";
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
            className="mt-6 sm:mt-8 max-w-xl"
          >
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
              Contact Us
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-4">
              Got feedback?{" "}
              <span className="text-purple-700">We want it.</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Found a bug, have a feature idea, or just want to say hi — we read
              every message.
            </p>
          </Motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
        {/* Left: info */}
        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-5 min-w-0"
        >
          <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-base font-bold text-gray-900 mb-1.5">
              Response time
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              We typically respond within 1–2 business days directly to the
              email address you provide in the form.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-pink-600" />
            </div>
            <h2 className="text-base font-bold text-gray-900 mb-1.5">
              Helpful details to include
            </h2>
            <ul className="text-sm text-gray-600 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>For bugs: steps to reproduce and your browser/device.</li>
              <li>For feature ideas: what problem it solves for you.</li>
              <li>For account issues: the email tied to your account.</li>
            </ul>
          </div>
        </Motion.div>

        {/* Right: form */}
        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3 min-w-0"
        >
          {submitted ? (
            <Motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-gray-200 shadow-xs p-8 sm:p-10 text-center space-y-4"
            >
              <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto" />
              <h3 className="text-xl font-black text-gray-900">
                Message sent!
              </h3>
              <p className="text-gray-600 text-sm">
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
              className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-8 space-y-5"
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
                <div>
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
                  {user?.email && (
                    <p className="mt-1 text-xs text-gray-500">
                      Pre-filled from your account — edit if you prefer a reply
                      elsewhere.
                    </p>
                  )}
                </div>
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
