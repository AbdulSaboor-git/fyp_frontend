"use client";

import { useMemo, useState } from "react";
import { motion as Motion } from "framer-motion";
import Header from "@/components/layout/header";
import {
  InputField,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/components";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";

// ---------------- MOCK ----------------
const mockJD = {
  title: "Senior Frontend Engineer",
  company: "Stripe",
  skillsRequired: [
    "React",
    "TypeScript",
    "GraphQL",
    "Performance Optimization",
    "Testing",
    "Accessibility",
  ],
};

const mockResume = {
  contact: { title: "Frontend Developer" },
  skills: ["React", "JavaScript", "CSS", "HTML"],
};

// ---------------- HELPERS ----------------
const normalize = (arr = []) =>
  arr.map((s) => (typeof s === "string" ? s : s?.name)).filter(Boolean);

const diffSkills = (resumeSkills, jdSkills) => {
  const r = new Set(normalize(resumeSkills).map((s) => s.toLowerCase()));
  const j = normalize(jdSkills);

  const matched = [];
  const missing = [];

  j.forEach((skill) => {
    if (r.has(skill.toLowerCase())) matched.push(skill);
    else missing.push(skill);
  });

  return { matched, missing };
};

const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 100));

// ---------------- UI ----------------
function KPI({ label, value, hint }) {
  return (
    <div className="p-4 bg-white rounded-2xl shadow border border-gray-100">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {hint && <div className="text-xs text-gray-500 mt-1">{hint}</div>}
    </div>
  );
}

function Pill({ text, variant = "default" }) {
  const styles = {
    default: "bg-gray-100 text-gray-700",
    success: "bg-green-100 text-green-700",
    danger: "bg-red-100 text-red-700",
    warn: "bg-yellow-100 text-yellow-700",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs ${styles[variant]}`}>
      {text}
    </span>
  );
}

function SkillList({ title, items, variant }) {
  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-3">
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.length === 0 && (
          <span className="text-sm text-gray-500">No items</span>
        )}
        {items.map((s) => (
          <Pill key={s} text={s} variant={variant} />
        ))}
      </div>
    </div>
  );
}

function GapHeat({ matched, missing }) {
  const total = matched.length + missing.length;
  const coverage = pct(matched.length, total);

  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Skill Coverage</h3>
        <span className="text-sm text-gray-600">{coverage}%</span>
      </div>
      <div className="w-full bg-gray-200 h-2 rounded">
        <div
          className="bg-purple-600 h-2 rounded"
          style={{ width: `${coverage}%` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
        <div className="p-3 bg-green-50 rounded-lg">
          <div className="font-semibold text-green-700">Matched</div>
          <div>{matched.length}</div>
        </div>
        <div className="p-3 bg-red-50 rounded-lg">
          <div className="font-semibold text-red-700">Missing</div>
          <div>{missing.length}</div>
        </div>
      </div>
    </div>
  );
}

function ActionPanel({ missing }) {
  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-4">
      <h3 className="font-semibold text-gray-900">Recommended Actions</h3>
      <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
        {missing.slice(0, 4).map((s) => (
          <li key={s}>
            Add or highlight <b>{s}</b> in your resume
          </li>
        ))}
        <li>Include quantified achievements for impact</li>
        <li>Align keywords with the job description</li>
      </ul>
      <div className="flex gap-3 pt-2">
        <PrimaryButton
          onClick={() => (window.location.href = "/optimize-resume")}
        >
          Optimize Resume
        </PrimaryButton>
        <SecondaryButton onClick={() => (window.location.href = "/job-search")}>
          Find Matching Jobs
        </SecondaryButton>
      </div>
    </div>
  );
}

function Inputs({ jdText, setJdText, onUseMock }) {
  return (
    <div className="p-5 bg-white rounded-2xl shadow space-y-4">
      <h3 className="font-semibold text-gray-900">
        Analyze Against Job Description
      </h3>
      <textarea
        value={jdText}
        onChange={(e) => setJdText(e.target.value)}
        placeholder="Paste job description or required skills..."
        rows={4}
        className="w-full px-4 py-3 text-sm text-gray-700 bg-white rounded-xl border-2 border-purple-600/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none resize-none"
      />
      <div className="flex gap-3">
        <PrimaryButton onClick={onUseMock}>Use Sample JD</PrimaryButton>
        <SecondaryButton>Parse JD (future)</SecondaryButton>
      </div>
    </div>
  );
}

const PAGE_STATE = { INPUT: "input", RESULTS: "results" };

// ---------------- MAIN ----------------
export default function SkillGapAnalyzerPage() {
  const [resume] = useState(mockResume);
  const [jd, setJd] = useState(null);
  const [jdText, setJdText] = useState("");
  const [pageState, setPageState] = useState(PAGE_STATE.INPUT);

  const { matched, missing } = useMemo(() => {
    if (!jd) return { matched: [], missing: [] };
    return diffSkills(resume.skills, jd.skillsRequired);
  }, [resume, jd]);

  const coverage = useMemo(() => {
    const total = matched.length + missing.length;
    return pct(matched.length, total);
  }, [matched, missing]);

  const onResumeParse = (parsed) => {
    setPageState(PAGE_STATE.RESULTS);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pb-8">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />
        <div className="flex items-end justify-between mt-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Skill Gap Analyzer
            </h1>
            <p className="text-sm text-gray-600">
              Compare your resume against a job description to find missing
              skills.
            </p>
          </div>
          {/* <div className="hidden md:flex gap-3">
            <Pill text="Resume Loaded" variant="success" />
            {jd && <Pill text="JD Loaded" variant="warn" />}
          </div> */}
        </div>

        {pageState === PAGE_STATE.INPUT && (
          <ImportAndParseResume handleResumeImport={onResumeParse} />
        )}

        {/* INPUTS */}
        <Inputs
          jdText={jdText}
          setJdText={setJdText}
          onUseMock={() => setJd(mockJD)}
        />

        {/* DASHBOARD */}
        {pageState === PAGE_STATE.RESULTS && (
          <>
            <div className="grid lg:grid-cols-4 gap-4">
              <KPI
                label="Coverage"
                value={`${coverage}%`}
                hint="Matched / Required"
              />
              <KPI label="Matched Skills" value={matched.length} />
              <KPI label="Missing Skills" value={missing.length} />
              <KPI label="Target Role" value={jd?.title || "—"} />
            </div>

            {/* MAIN GRID */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <GapHeat matched={matched} missing={missing} />

                <div className="grid md:grid-cols-2 gap-6">
                  <SkillList
                    title="Matched Skills"
                    items={matched}
                    variant="success"
                  />
                  <SkillList
                    title="Missing Skills"
                    items={missing}
                    variant="danger"
                  />
                </div>
              </div>

              <div className="space-y-6">
                <ActionPanel missing={missing} />

                {/* Resume Snapshot */}
                <div className="p-5 bg-white rounded-2xl shadow space-y-3">
                  <h3 className="font-semibold text-gray-900">
                    Resume Snapshot
                  </h3>
                  <p className="text-sm text-gray-600">
                    {resume.contact?.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {normalize(resume.skills)
                      .slice(0, 8)
                      .map((s) => (
                        <Pill key={s} text={s} />
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER CTA */}
            <div className="flex justify-center gap-4">
              <PrimaryButton
                onClick={() => (window.location.href = "/optimize-resume")}
              >
                Optimize Resume
              </PrimaryButton>
              <SecondaryButton onClick={() => setJd(null)}>
                Reset
              </SecondaryButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
