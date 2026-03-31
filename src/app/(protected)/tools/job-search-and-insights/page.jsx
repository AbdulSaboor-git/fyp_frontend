"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion as Motion } from "framer-motion";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";

/* ================= MOCK DATA ================= */
const mockJobs = [
  {
    id: "1",
    title: "Frontend Engineer",
    company: "Google",
    location: "Remote",
    type: "Full-time",
    experienceLevel: "Mid",
    salary: "$4k - $6k / mo",
    postedAt: "2 days ago",
    skillsRequired: ["React", "JavaScript", "CSS"],
    matchScore: 82,
    matchedSkills: ["React", "JavaScript"],
    missingSkills: ["CSS"],
  },
  {
    id: "2",
    title: "Full Stack Developer",
    company: "Amazon",
    location: "Lahore",
    type: "Full-time",
    experienceLevel: "Senior",
    salary: "$6k - $9k / mo",
    postedAt: "5 days ago",
    skillsRequired: ["Node.js", "React", "MongoDB"],
    matchScore: 65,
    matchedSkills: ["React"],
    missingSkills: ["Node.js", "MongoDB"],
  },
];

/* ================= HELPERS ================= */
const scoreColor = (score) => {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-600";
};

const getInitials = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/* ================= HOOKS ================= */
function useJobs({ query, filters, resumeMode }) {
  const [jobs, setJobs] = useState(mockJobs);

  useEffect(() => {
    if (resumeMode) {
      setJobs(mockJobs.map((j) => ({ ...j, matchScore: j.matchScore + 10 })));
    } else {
      setJobs(mockJobs);
    }
  }, [resumeMode]);

  return useMemo(() => {
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(query.toLowerCase()) &&
        j.location.toLowerCase().includes(filters.location.toLowerCase()) &&
        j.skillsRequired
          .join(" ")
          .toLowerCase()
          .includes(filters.skill.toLowerCase()),
    );
  }, [jobs, query, filters]);
}

/* ================= COMPONENTS ================= */

function TopBar({
  query,
  setQuery,
  resumeMode,
  setResumeMode,
  onUpload,
  resume,
  className,
}) {
  const fileRef = useRef();

  return (
    <div
      className={`bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between ${className}`}
    >
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search jobs, skills, companies..."
        className="w-full lg:w-1/2 px-4 py-2 border border-gray-200 rounded-xl outline-none text-gray-700 placeholder-gray-400"
      />

      <div className="flex gap-2 sm:gap-3 items-center flex-wrap">
        <button
          onClick={() => setResumeMode(!resumeMode)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition ${
            resumeMode
              ? "bg-purple-600 text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          Resume Mode {resumeMode ? "On" : "Off"}
        </button>

        {resumeMode && (
          <>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                const parsed = {
                  contact: { title: "Frontend Developer" },
                  skills: ["React", "JavaScript", "HTML", "Next.js"],
                };

                onUpload(parsed);
              }}
            />

            <button
              onClick={() => fileRef.current.click()}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl"
            >
              {resume ? "Replace Resume" : "Upload Resume"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ResumeSummary({ resume }) {
  if (!resume) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div>
        <p className="text-xs text-gray-500">Active Resume</p>
        <p className="font-semibold text-gray-800">{resume.contact?.title}</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {resume.skills.map((s, i) => (
          <span
            key={i}
            className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function JobCard({ job, onSelect, resumeMode }) {
  return (
    <Motion.div
      whileHover={{ scale: 1.02 }}
      onClick={() => onSelect(job)}
      className="bg-white border border-gray-200 rounded-2xl p-5 cursor-pointer hover:shadow-md transition"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-gray-200 text-gray-600 flex items-center justify-center rounded-lg text-sm font-semibold">
            {getInitials(job.company)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{job.title}</h3>
            <p className="text-sm text-gray-500">{job.company}</p>
          </div>
        </div>

        {resumeMode && (
          <span
            className={`text-sm font-semibold ${scoreColor(job.matchScore)}`}
          >
            {job.matchScore}%
          </span>
        )}
      </div>

      <div className="text-xs text-gray-500 flex justify-between mb-2">
        <span>{job.location}</span>
        <span>{job.postedAt}</span>
      </div>

      <div className="text-xs text-gray-500 flex justify-between mb-3">
        <span>
          {job.type} • {job.experienceLevel}
        </span>
        <span>{job.salary}</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {job.skillsRequired.map((s) => (
          <span
            key={s}
            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
          >
            {s}
          </span>
        ))}
      </div>
    </Motion.div>
  );
}

function AIInsights({ job }) {
  if (!job) {
    return (
      <div className="p-6 text-center text-gray-500">
        Select a job to view AI insights
      </div>
    );
  }

  return (
    <div className="p-5 space-y-4">
      <h3 className="font-semibold text-gray-800">AI Insights</h3>

      <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
        <p className="text-xs text-gray-500">Match Score</p>
        <p className={`text-lg font-bold ${scoreColor(job.matchScore)}`}>
          {job.matchScore}%
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-600 mb-1">Matched Skills</p>
        <div className="flex gap-2 flex-wrap">
          {job.matchedSkills.map((s) => (
            <span
              key={s}
              className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-gray-600 mb-1">Missing Skills</p>
        <div className="flex gap-2 flex-wrap">
          {job.missingSkills.map((s) => (
            <span
              key={s}
              className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Filters({ filters, setFilters }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
      <h3 className="font-semibold text-gray-800">Filters</h3>

      <input
        placeholder="Location"
        value={filters.location}
        onChange={(e) =>
          setFilters((f) => ({ ...f, location: e.target.value }))
        }
        className="w-full px-3 py-2 border border-gray-200 rounded text-gray-700"
      />

      <input
        placeholder="Skill"
        value={filters.skill}
        onChange={(e) => setFilters((f) => ({ ...f, skill: e.target.value }))}
        className="w-full px-3 py-2 border border-gray-200 rounded text-gray-700"
      />
    </div>
  );
}

/* ================= MAIN ================= */

export default function JobSearchPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ location: "", skill: "" });
  const [resumeMode, setResumeMode] = useState(false);
  const [resume, setResume] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const jobs = useJobs({ query, filters, resumeMode });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pb-8">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />

        <TopBar
          query={query}
          setQuery={setQuery}
          resumeMode={resumeMode}
          setResumeMode={setResumeMode}
          onUpload={setResume}
          resume={resume}
          className={"mt-8"}
        />

        {resumeMode && <ResumeSummary resume={resume} />}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="hidden lg:block">
            <Filters filters={filters} setFilters={setFilters} />
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {jobs.length === 0 ? (
              <div className="col-span-full text-center text-gray-500 py-10">
                No jobs found
              </div>
            ) : (
              jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onSelect={setSelectedJob}
                  resumeMode={resumeMode}
                />
              ))
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl sticky top-20 h-fit">
            <AIInsights job={selectedJob} />
          </div>
        </div>
      </div>
    </div>
  );
}
