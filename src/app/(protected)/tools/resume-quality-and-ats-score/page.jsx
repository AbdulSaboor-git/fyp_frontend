"use client";

import { useState } from "react";
import { motion as Motion } from "framer-motion";
import Header from "@/components/layout/header";
import { PrimaryButton, SecondaryButton } from "@/components/ui/components";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
const PAGE_STATE = { SETUP: "setup", RESULTS: "results" };
// ---------------- MOCK DATA ----------------
const mockAnalysis = {
  score: 78,
  sections: {
    Skills: 85,
    Experience: 70,
    Formatting: 80,
    Readability: 75,
  },
  strengths: [
    "Strong technical skill coverage",
    "Good section structure and formatting",
  ],
  weaknesses: [
    "Lack of quantified achievements",
    "Weak action verbs in experience",
  ],
  insights: [
    "Add measurable impact like 'increased performance by 30%'",
    "Use stronger action verbs like 'engineered', 'optimized'",
    "Include missing skills relevant to your target job",
  ],
};

// ---------------- HELPERS ----------------
const scoreColor = (score) => {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-600";
};

// ---------------- COMPONENTS ----------------

function CircularScore({ score }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="140" height="140">
        <circle
          cx="70"
          cy="70"
          r={radius}
          stroke="#e5e7eb"
          strokeWidth="10"
          fill="none"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          stroke="#7c3aed"
          strokeWidth="10"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className={`-mt-20 text-3xl font-bold ${scoreColor(score)}`}>
        {score}%
      </div>
      <p className="text-xs text-gray-500 mt-2">ATS Score</p>
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow border border-gray-100">
      <p className="text-sm text-gray-600">{label}</p>
      <p className={`text-xl font-bold ${scoreColor(value)}`}>{value}%</p>
      <div className="mt-2 bg-gray-200 h-1.5 rounded">
        <div
          className="bg-purple-600 h-1.5 rounded"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function StrengthWeakness({ title, items, color }) {
  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-3">
      <h3 className="font-semibold text-gray-900">{title}</h3>
      {items.map((item, i) => (
        <div
          key={i}
          className={`text-sm p-3 rounded-lg ${color === "green" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {item}
        </div>
      ))}
    </div>
  );
}

function InsightsCard({ insights }) {
  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-3">
      <h3 className="font-semibold text-gray-900">AI Suggestions</h3>
      {insights.map((i, idx) => (
        <div
          key={idx}
          className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg"
        >
          {i}
        </div>
      ))}
    </div>
  );
}

function UploadSection({ onAnalyze }) {
  return (
    <div className="p-10 bg-white rounded-2xl shadow text-center border border-dashed border-purple-300">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Resume Quality Checker
      </h2>
      <p className="text-gray-600 mb-6">
        Upload your resume to get detailed ATS analysis and improvement
        suggestions
      </p>
      <PrimaryButton onClick={onAnalyze}>Upload & Analyze</PrimaryButton>
    </div>
  );
}

// ---------------- MAIN ----------------

export default function ResumeQualityChecker() {
  const [analysis, setAnalysis] = useState(null);
  const [pageState, setPageState] = useState(PAGE_STATE.SETUP);

  const handleResumeImport = (parsedData) => {
    setPageState(PAGE_STATE.RESULTS);
    scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />

        {pageState === PAGE_STATE.SETUP && (
          <ImportAndParseResume
            handleResumeImport={handleResumeImport}
            allowStartWithBlank={false}
            allowTemplateSelection={false}
          />
        )}

        {pageState === PAGE_STATE.RESULTS && (
          <>
            {/* TOP DASHBOARD */}
            <div className="grid lg:grid-cols-3 gap-6 mt-8 items-center">
              <div className="bg-white p-6 rounded-2xl shadow flex justify-center">
                <CircularScore score={analysis.score} />
              </div>

              <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
                {Object.entries(analysis.sections).map(([k, v]) => (
                  <MetricCard key={k} label={k} value={v} />
                ))}
              </div>
            </div>

            {/* STRENGTHS / WEAKNESSES */}
            <div className="grid md:grid-cols-2 gap-6">
              <StrengthWeakness
                title="Strengths"
                items={analysis.strengths}
                color="green"
              />

              <StrengthWeakness
                title="Weaknesses"
                items={analysis.weaknesses}
                color="red"
              />
            </div>

            {/* AI INSIGHTS */}
            <InsightsCard insights={analysis.insights} />

            {/* CTA */}
            <div className="flex justify-center gap-4">
              <PrimaryButton
                onClick={() => (window.location.href = "/optimize-resume")}
              >
                Improve Resume with AI
              </PrimaryButton>

              <SecondaryButton onClick={() => setAnalysis(null)}>
                Analyze Another Resume
              </SecondaryButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
