"use client";

import { useEffect, useState, useRef } from "react";
import {
  Section,
  AddButton,
  RemoveButton,
} from "@/app/(protected)/optimize-resume/components/resume_editor_components";
import { getUserProfileFromLocalStorage } from "@/lib/auth";
import Header from "@/components/layout/header";
import { useRouter } from "next/navigation";
import {
  BackButton,
  InputField,
  PrimaryButton,
  SecondaryButton,
  TextareaField,
} from "@/components/ui/components";
import { Download, Eye, FileText, Printer, RefreshCw } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { useReactToPrint } from "react-to-print";
import ResumeTemplate_1 from "../resume_templates/ResumeTemplate_1";
import ResumeTemplate_2 from "../resume_templates/ResumeTemplate_2";
import ResumeTemplate_3 from "../resume_templates/ResumeTemplate_3";

// ---------------------------
// UUID Generator (matches Python uuid4)
// ---------------------------
const generateUUID = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// ---------------------------
// Initial Resume Data
// ---------------------------
const default_initialResumeData = {
  resume_id: generateUUID(),
  source_file: null,
  contact: {
    name: "",
    title: "",
    email: "",
    phones: [],
    location: "",
    profiles: [],
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  tools: [],
  projects: [],
  certifications: [],
  achievements: [],
  publications: [],
  volunteer: [],
  languages: [],
  awards: [],
  hobbies: [],
  sections: [],
  raw_text: "",
  metadata: {},
  created_at: new Date().toISOString(),
};

const initialResumeData = {
  resume_id: "7a3f4b2e-1c9d-4e5b-8a2f-3f2c9b0a1e77",
  source_file: null,

  contact: {
    name: "John Doe",
    title: "Senior Full Stack Software Engineer",
    email: "ahmad.raza.dev@gmail.com",
    phones: ["+92 300 1234567"],
    location: "Lahore, Pakistan",
    profiles: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/johndoe" },
      { platform: "GitHub", url: "https://github.com/johndoe-dev" },
      { platform: "Portfolio", url: "johndoe.dev" },
    ],
  },

  summary:
    "Results-driven Full Stack Engineer with 7+ years of experience building scalable web applications, distributed systems, and high-performance APIs. Strong expertise in React, Node.js, and cloud-native architecture. Passionate about performance optimization, clean architecture, and shipping reliable software at scale.",

  experience: [
    {
      id: "exp1",
      title: "Senior Full Stack Engineer",
      company: "TechNova Solutions",
      location: "Lahore, Pakistan",
      date_range: { start: "Jan 2022", end: "", is_current: true },
      description: [
        "Led development of multi-tenant SaaS platform serving 120k+ active users.",
        "Architected microservices infrastructure using Node.js and Docker.",
        "Implemented advanced caching strategies reducing API latency by 48%.",
      ],
      achievements: [
        "Reduced cloud infrastructure cost by 32% through performance optimization.",
        "Designed CI/CD pipeline reducing deployment time from 40 min to 6 min.",
      ],
      raw_block: null,
      confidence: null,
    },
    {
      id: "exp2",
      title: "Full Stack Developer",
      company: "ByteCraft Labs",
      location: "Remote",
      date_range: { start: "Jun 2019", end: "Dec 2021", is_current: false },
      description: [
        "Built production-grade React dashboards with real-time analytics.",
        "Developed REST and GraphQL APIs for fintech clients.",
        "Collaborated with UX teams to improve product usability.",
      ],
      achievements: [
        "Improved frontend performance score from 62 to 94 (Lighthouse).",
      ],
      raw_block: null,
      confidence: null,
    },
  ],

  education: [
    {
      id: "edu1",
      institution: "University of Engineering and Technology",
      city: "Lahore",
      degree: "Bachelor of Science",
      field_of_study: "Computer Science",
      date_range: { start: "2015", end: "2019", is_current: false },
      gpa: "3.62 / 4.00",
      coursework: [
        "Data Structures",
        "Operating Systems",
        "Distributed Systems",
        "Machine Learning",
      ],
      raw_block: null,
      confidence: null,
    },
  ],

  skills: [
    { name: "JavaScript", category: "Programming", proficiency: "Expert" },
    { name: "TypeScript", category: "Programming", proficiency: "Advanced" },
    { name: "Python", category: "Programming", proficiency: "Advanced" },
    { name: "React", category: "Frontend", proficiency: "Expert" },
    { name: "Next.js", category: "Frontend", proficiency: "Advanced" },
    { name: "Node.js", category: "Backend", proficiency: "Expert" },
    { name: "PostgreSQL", category: "Database", proficiency: "Advanced" },
  ],

  tools: [
    { name: "Docker", category: "DevOps" },
    { name: "Kubernetes", category: "DevOps" },
    { name: "AWS", category: "Cloud" },
    { name: "GitHub Actions", category: "CI/CD" },
    { name: "Redis", category: "Infrastructure" },
  ],

  projects: [
    {
      id: "proj1",
      name: "AI Resume Builder SaaS",
      description:
        "Full-stack AI-powered resume generation platform with template rendering and PDF export.",
      technologies: ["React", "Node.js", "OpenAI API", "PostgreSQL"],
      url: "https://resumeai.app",
      github: "github.com/johndoe-dev/resume-builder",
      date: "2024",
      role: "Lead Developer",
      highlights: [
        "Implemented dynamic template rendering engine.",
        "Integrated AI content generation pipeline.",
        "Supports 10k+ monthly active users.",
      ],
      raw_block: null,
    },
    {
      id: "proj2",
      name: "Realtime Analytics Dashboard",
      description:
        "Streaming analytics dashboard processing live event data with WebSockets.",
      technologies: ["React", "Node.js", "Redis", "WebSocket"],
      url: "",
      github: "github.com/johndoe-dev/realtime-dashboard",
      date: "2023",
      role: "Full Stack Engineer",
      highlights: ["Processes 50k events/minute with sub-second latency."],
      raw_block: null,
    },
  ],

  certifications: [
    {
      id: "cert1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "2023",
      expiry_date: "2026",
      credential_id: "AWS-CSA-112233",
      url: "https://aws.amazon.com/certification",
      raw_block: null,
    },
  ],

  achievements: [
    "Top 1% contributor on internal engineering productivity metrics.",
    "Winner of National Software Innovation Hackathon 2022.",
  ],

  publications: [
    {
      id: "pub1",
      title: "Scaling Microservices for High Throughput Systems",
      authors: ["John Doe"],
      venue: "International Journal of Software Engineering",
      date: "2023",
      url: "",
      doi: "10.1234/ijse.2023.56789",
    },
  ],

  volunteer: [
    {
      id: "vol1",
      organization: "Code for Pakistan",
      role: "Mentor",
      date_range: { start: "2021", end: "", is_current: true },
      description:
        "Mentor junior developers in open-source and software engineering fundamentals.",
      achievements: ["Guided 40+ students into professional software careers."],
    },
  ],

  languages: [
    { language: "English", proficiency: "Fluent" },
    { language: "Urdu", proficiency: "Native" },
  ],

  awards: ["Employee of the Year — TechNova Solutions (2023)"],

  hobbies: [
    { name: "Chess", description: "Competitive online player" },
    { name: "Hiking", description: "Mountain trails and nature photography" },
  ],

  sections: [],
  raw_text: "",
  metadata: {},
  created_at: new Date().toISOString(),
};

// ---------------------------
// Available Templates
// ---------------------------
const TEMPLATES = [
  {
    id: "classic-professional",
    name: "Classic Professional",
    description: "ATS-friendly single column",
    component: ResumeTemplate_1,
  },
  {
    id: "classic-professional-compact",
    name: "Classic Professional Compact",
    description: "ATS-friendly single column with compact spacing",
    component: ResumeTemplate_2,
  },
  {
    id: "Two-column-professional-compact",
    name: "Two Column Professional Compact",
    description: "Two-column design with compact spacing",
    component: ResumeTemplate_3,
  },
  // Future templates will go here
  // {
  //   id: "modern-creative",
  //   name: "Modern Creative",
  //   description: "Two-column design with colors",
  //   component: ModernTemplate,
  // },
];

// ---------------------------
// Main Component
// ---------------------------
export default function ResumeBuilderPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [resumeData, setResumeData] = useState(initialResumeData);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0].id);
  const [showPreview, setShowPreview] = useState(true);
  const resumeRef = useRef(null);
  const [pageZoom, setPageZoom] = useState(0.8);
  const [minZoom, setMinZoom] = useState(50);

  useEffect(() => {
    const u = getUserProfileFromLocalStorage();
    u.then((profile) => {
      if (profile) {
        setUser(profile);
      }
    });
  }, []);

  const [expandedSections, setExpandedSections] = useState({
    contact: true,
    summary: false,
    experience: false,
    education: false,
    skills: false,
    tools: false,
    projects: false,
    certifications: false,
    languages: false,
    awards: false,
    achievements: false,
    publications: false,
    volunteer: false,
    hobbies: false,
  });

  const toggleSection = (section) =>
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));

  // ---------------------------
  // Print to PDF Handler
  // ---------------------------

  const handlePrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: `${resumeData.contact.name || "Resume"}_${
      new Date().toISOString().split("T")[0]
    }`,
    pageStyle: `
    @page {
      size: letter;
      margin: 0;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  `,
  });

  // Fallback print for browsers without react-to-print
  const handleFallbackPrint = () => {
    window.print();
  };

  // ---------------------------
  // Change Handlers
  // ---------------------------
  const updateField = (path, value) => {
    setResumeData((prev) => {
      const newData = { ...prev };
      const keys = path.split(".");
      let current = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const updateArrayItem = (section, index, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const updateNestedArray = (section, itemIndex, field, subIndex, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) => {
        if (i === itemIndex) {
          const newArray = [...item[field]];
          newArray[subIndex] = value;
          return { ...item, [field]: newArray };
        }
        return item;
      }),
    }));
  };

  const updateNestedObject = (section, itemIndex, field, subField, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === itemIndex
          ? { ...item, [field]: { ...item[field], [subField]: value } }
          : item,
      ),
    }));
  };

  const addToArray = (section, template) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: [...prev[section], template],
    }));
  };

  const removeFromArray = (section, index) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  const addToNestedArray = (section, itemIndex, field, value = "") => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === itemIndex ? { ...item, [field]: [...item[field], value] } : item,
      ),
    }));
  };

  const removeFromNestedArray = (section, itemIndex, field, subIndex) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === itemIndex
          ? { ...item, [field]: item[field].filter((_, si) => si !== subIndex) }
          : item,
      ),
    }));
  };

  // ---------------------------
  // Templates
  // ---------------------------
  const templates = {
    job: {
      id: generateUUID(),
      title: "",
      company: "",
      location: "",
      date_range: { start: "", end: "", is_current: false },
      description: [],
      achievements: [],
      raw_block: null,
      confidence: null,
    },
    education: {
      id: generateUUID(),
      institution: "",
      city: "",
      degree: "",
      field_of_study: "",
      date_range: { start: "", end: "", is_current: false },
      gpa: "",
      coursework: [],
      raw_block: null,
      confidence: null,
    },
    skill: { name: "", category: "", proficiency: "" },
    tool: { name: "", category: "" },
    project: {
      id: generateUUID(),
      name: "",
      description: "",
      technologies: [],
      url: "",
      github: "",
      date: "",
      role: "",
      highlights: [],
      raw_block: null,
    },
    certification: {
      id: generateUUID(),
      name: "",
      issuer: "",
      date: "",
      expiry_date: "",
      credential_id: "",
      url: "",
      raw_block: null,
    },
    language: { language: "", proficiency: "" },
    publication: {
      id: generateUUID(),
      title: "",
      authors: [],
      venue: "",
      date: "",
      url: "",
      doi: "",
    },
    volunteer: {
      id: generateUUID(),
      organization: "",
      role: "",
      date_range: { start: "", end: "", is_current: false },
      description: "",
      achievements: [],
    },
    hobby: { name: "", description: "" },
    profile: { platform: "", url: "" },
  };

  // Get selected template component
  const SelectedTemplateComponent =
    TEMPLATES.find((t) => t.id === selectedTemplate)?.component ||
    TEMPLATES[0].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <Header user={user} />

      <div className="p-4 sm:p-6 lg:p-8 pb-2 sm:pb-4 lg:pb-6">
        <div className="max-w-[1800px] mx-auto relative">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <BackButton
              className="w-fit"
              returnTo="Home"
              onClick={() => router.push("/")}
            />

            <div className="flex flex-wrap items-center gap-3 justify-end">
              {/* Toggle Preview (Mobile) */}
              <SecondaryButton
                onClick={() => setShowPreview(!showPreview)}
                className="lg:hidden max-w-fit inline-flex items-center gap-2 "
              >
                <Eye className="w-4 h-4" />
                {showPreview ? "Hide Preview" : "Show Preview"}
              </SecondaryButton>
              <SecondaryButton
                onClick={() => setResumeData(default_initialResumeData)}
                className="max-w-fit inline-flex items-center gap-2 "
              >
                <RefreshCw className="w-4 h-4" />
                Reset Resume Data
              </SecondaryButton>

              {/* Print Button */}
              {/* <button
                onClick={handlePrint || handleFallbackPrint}
                className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </button>

              <PrimaryButton
                className="text-xs sm:text-sm max-w-fit"
                onClick={() => {}}
              >
                <span className="hidden sm:inline">Upload Resume</span>
                <span className="sm:hidden">Upload</span>
              </PrimaryButton> */}
            </div>
          </div>

          {/* Template Selector */}
          <Motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg mb-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
                  Choose Template
                </h2>
                <p className="text-xs sm:text-sm text-gray-600">
                  Select a professional template for your resume
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-medium ${
                      selectedTemplate === template.id
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent shadow-lg"
                        : "bg-white text-gray-700 border-gray-300 hover:border-purple-400"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <div className="text-left">
                      <div className="text-sm font-semibold">
                        {template.name}
                      </div>
                      <div className="text-xs opacity-90">
                        {template.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Motion.div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-4">
            {/* Left Panel - Form Editor */}
            <div className={`space-y-4`}>
              {/* CONTACT */}
              <Section
                title="Contact Information"
                expanded={expandedSections.contact}
                toggle={() => toggleSection("contact")}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Full Name"
                    value={resumeData.contact.name}
                    onChange={(e) =>
                      updateField("contact.name", e.target.value)
                    }
                    placeholder="John Doe"
                  />
                  <InputField
                    label="Title"
                    value={resumeData.contact.title}
                    onChange={(e) =>
                      updateField("contact.title", e.target.value)
                    }
                    placeholder="Software Engineer"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Email"
                    value={resumeData.contact.email}
                    onChange={(e) =>
                      updateField("contact.email", e.target.value)
                    }
                    placeholder="john@example.com"
                  />
                  <InputField
                    label="Location"
                    value={resumeData.contact.location}
                    onChange={(e) =>
                      updateField("contact.location", e.target.value)
                    }
                    placeholder="San Francisco, CA"
                  />
                </div>

                {/* Phone Numbers */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Phone Numbers
                  </label>
                  {resumeData.contact.phones.map((phone, idx) => (
                    <div key={idx} className="flex w-full gap-2 mb-2">
                      <InputField
                        type="text"
                        value={phone}
                        onChange={(e) => {
                          const newPhones = [...resumeData.contact.phones];
                          newPhones[idx] = e.target.value;
                          updateField("contact.phones", newPhones);
                        }}
                        placeholder="+1 (555) 123-4567"
                        // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                      />
                      <RemoveButton
                        onClick={() => {
                          const newPhones = resumeData.contact.phones.filter(
                            (_, i) => i !== idx,
                          );
                          updateField("contact.phones", newPhones);
                        }}
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateField("contact.phones", [
                        ...resumeData.contact.phones,
                        "",
                      ])
                    }
                    text="Add Phone"
                  />
                </div>

                {/* Profiles */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Social Profiles
                  </label>
                  {resumeData.contact.profiles.map((profile, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2 mb-2">
                      <InputField
                        type="text"
                        value={profile.platform}
                        onChange={(e) => {
                          const newProfiles = [...resumeData.contact.profiles];
                          newProfiles[idx].platform = e.target.value;
                          updateField("contact.profiles", newProfiles);
                        }}
                        placeholder="LinkedIn"
                        // className="px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                      />
                      <div className="flex gap-2">
                        <InputField
                          type="text"
                          value={profile.url}
                          onChange={(e) => {
                            const newProfiles = [
                              ...resumeData.contact.profiles,
                            ];
                            newProfiles[idx].url = e.target.value;
                            updateField("contact.profiles", newProfiles);
                          }}
                          placeholder="https://linkedin.com/in/..."
                          // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                        />
                        <RemoveButton
                          onClick={() => {
                            const newProfiles =
                              resumeData.contact.profiles.filter(
                                (_, i) => i !== idx,
                              );
                            updateField("contact.profiles", newProfiles);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateField("contact.profiles", [
                        ...resumeData.contact.profiles,
                        { platform: "", url: "" },
                      ])
                    }
                    text="Add Profile"
                  />
                </div>
              </Section>

              {/* SUMMARY */}
              <Section
                title="Professional Summary"
                expanded={expandedSections.summary}
                toggle={() => toggleSection("summary")}
              >
                <TextareaField
                  label="Summary"
                  value={resumeData.summary}
                  onChange={(e) => updateField("summary", e)}
                  placeholder="Brief professional summary highlighting your expertise, experience, and career goals..."
                  rows={5}
                />
              </Section>

              {/* EXPERIENCE */}
              <Section
                title="Work Experience"
                expanded={expandedSections.experience}
                toggle={() => toggleSection("experience")}
              >
                {resumeData.experience.map((job, idx) => (
                  <div
                    key={job.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("experience", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Job Title"
                        value={job.title}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            idx,
                            "title",
                            e.target.value,
                          )
                        }
                        placeholder="Senior Developer"
                      />
                      <InputField
                        label="Company"
                        value={job.company}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            idx,
                            "company",
                            e.target.value,
                          )
                        }
                        placeholder="Tech Corp"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Location"
                        value={job.location}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            idx,
                            "location",
                            e.target.value,
                          )
                        }
                        placeholder="New York, NY"
                      />
                      <InputField
                        label="Start Date"
                        value={job.date_range?.start || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "experience",
                            idx,
                            "date_range",
                            "start",
                            e.target.value,
                          )
                        }
                        placeholder="Jan 2020"
                      />
                      <InputField
                        label="End Date"
                        value={job.date_range?.end || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "experience",
                            idx,
                            "date_range",
                            "end",
                            e.target.value,
                          )
                        }
                        placeholder="Present"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Responsibilities
                      </label>
                      {job.description?.map((desc, dIdx) => (
                        <div key={dIdx} className="flex gap-2">
                          <TextareaField
                            value={desc}
                            onChange={(e) =>
                              updateNestedArray(
                                "experience",
                                idx,
                                "description",
                                dIdx,
                                e,
                              )
                            }
                            placeholder="Describe your responsibility..."
                            // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                            rows="2"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "experience",
                                idx,
                                "description",
                                dIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("experience", idx, "description", "")
                        }
                        text="Add Responsibility"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Key Achievements
                      </label>
                      {job.achievements?.map((ach, aIdx) => (
                        <div key={aIdx} className="flex gap-2">
                          <TextareaField
                            value={ach}
                            onChange={(e) =>
                              updateNestedArray(
                                "experience",
                                idx,
                                "achievements",
                                aIdx,
                                e,
                              )
                            }
                            placeholder="Key achievement..."
                            // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                            rows="2"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "experience",
                                idx,
                                "achievements",
                                aIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray(
                            "experience",
                            idx,
                            "achievements",
                            "",
                          )
                        }
                        text="Add Achievement"
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("experience", templates.job)}
                  text="Add Job"
                />
              </Section>

              {/* EDUCATION */}
              <Section
                title="Education"
                expanded={expandedSections.education}
                toggle={() => toggleSection("education")}
              >
                {resumeData.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("education", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "institution",
                            e.target.value,
                          )
                        }
                        placeholder="University Name"
                      />
                      <InputField
                        label="City"
                        value={edu.city}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "city",
                            e.target.value,
                          )
                        }
                        placeholder="Boston, MA"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Degree"
                        value={edu.degree}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "degree",
                            e.target.value,
                          )
                        }
                        placeholder="Bachelor of Science"
                      />
                      <InputField
                        label="Field of Study"
                        value={edu.field_of_study}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "field_of_study",
                            e.target.value,
                          )
                        }
                        placeholder="Computer Science"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Start Date"
                        value={edu.date_range?.start || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "education",
                            idx,
                            "date_range",
                            "start",
                            e.target.value,
                          )
                        }
                        placeholder="Sep 2016"
                      />
                      <InputField
                        label="End Date"
                        value={edu.date_range?.end || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "education",
                            idx,
                            "date_range",
                            "end",
                            e.target.value,
                          )
                        }
                        placeholder="May 2020"
                      />
                      <InputField
                        label="GPA"
                        value={edu.gpa}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "gpa",
                            e.target.value,
                          )
                        }
                        placeholder="3.8/4.0"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Relevant Coursework
                      </label>
                      {edu.coursework?.map((course, cIdx) => (
                        <div key={cIdx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={course}
                            onChange={(e) =>
                              updateNestedArray(
                                "education",
                                idx,
                                "coursework",
                                cIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Course name"
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "education",
                                idx,
                                "coursework",
                                cIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("education", idx, "coursework", "")
                        }
                        text="Add Course"
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("education", templates.education)}
                  text="Add Education"
                />
              </Section>

              {/* SKILLS */}
              <Section
                title="Skills"
                expanded={expandedSections.skills}
                toggle={() => toggleSection("skills")}
              >
                {resumeData.skills.map((skill, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-3 items-end">
                    <InputField
                      label="Skill Name"
                      value={skill.name}
                      onChange={(e) =>
                        updateArrayItem("skills", idx, "name", e.target.value)
                      }
                      placeholder="JavaScript"
                    />
                    <InputField
                      label="Category"
                      value={skill.category}
                      onChange={(e) =>
                        updateArrayItem(
                          "skills",
                          idx,
                          "category",
                          e.target.value,
                        )
                      }
                      placeholder="Programming"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Proficiency"
                        value={skill.proficiency}
                        onChange={(e) =>
                          updateArrayItem(
                            "skills",
                            idx,
                            "proficiency",
                            e.target.value,
                          )
                        }
                        placeholder="Expert"
                      />
                      <RemoveButton
                        onClick={() => removeFromArray("skills", idx)}
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("skills", templates.skill)}
                  text="Add Skill"
                />
              </Section>

              {/* TOOLS */}
              <Section
                title="Tools & Technologies"
                expanded={expandedSections.tools}
                toggle={() => toggleSection("tools")}
              >
                {resumeData.tools.map((tool, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-3 items-end">
                    <InputField
                      label="Tool Name"
                      value={tool.name}
                      onChange={(e) =>
                        updateArrayItem("tools", idx, "name", e.target.value)
                      }
                      placeholder="Docker"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Category"
                        value={tool.category}
                        onChange={(e) =>
                          updateArrayItem(
                            "tools",
                            idx,
                            "category",
                            e.target.value,
                          )
                        }
                        placeholder="DevOps"
                      />
                      <RemoveButton
                        onClick={() => removeFromArray("tools", idx)}
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("tools", templates.tool)}
                  text="Add Tool"
                />
              </Section>

              {/* PROJECTS */}
              <Section
                title="Projects"
                expanded={expandedSections.projects}
                toggle={() => toggleSection("projects")}
              >
                {resumeData.projects.map((project, idx) => (
                  <div
                    key={project.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("projects", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Project Name"
                        value={project.name}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            idx,
                            "name",
                            e.target.value,
                          )
                        }
                        placeholder="E-commerce Platform"
                      />
                      <InputField
                        label="Role"
                        value={project.role}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            idx,
                            "role",
                            e.target.value,
                          )
                        }
                        placeholder="Lead Developer"
                      />
                    </div>

                    <TextareaField
                      label="Description"
                      value={project.description}
                      onChange={(e) =>
                        updateArrayItem("projects", idx, "description", e)
                      }
                      placeholder="Project description..."
                      rows={3}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Date"
                        value={project.date}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            idx,
                            "date",
                            e.target.value,
                          )
                        }
                        placeholder="2023"
                      />
                      <InputField
                        label="URL"
                        value={project.url}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            idx,
                            "url",
                            e.target.value,
                          )
                        }
                        placeholder="https://..."
                      />
                      <InputField
                        label="GitHub"
                        value={project.github}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            idx,
                            "github",
                            e.target.value,
                          )
                        }
                        placeholder="github.com/..."
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Technologies Used
                      </label>
                      {project.technologies?.map((tech, tIdx) => (
                        <div key={tIdx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={tech}
                            onChange={(e) =>
                              updateNestedArray(
                                "projects",
                                idx,
                                "technologies",
                                tIdx,
                                e.target.value,
                              )
                            }
                            placeholder="React"
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "projects",
                                idx,
                                "technologies",
                                tIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("projects", idx, "technologies", "")
                        }
                        text="Add Technology"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Key Highlights
                      </label>
                      {project.highlights?.map((highlight, hIdx) => (
                        <div key={hIdx} className="flex gap-2">
                          <TextareaField
                            value={highlight}
                            onChange={(e) =>
                              updateNestedArray(
                                "projects",
                                idx,
                                "highlights",
                                hIdx,
                                e,
                              )
                            }
                            placeholder="Achievement or feature..."
                            // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                            rows="2"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "projects",
                                idx,
                                "highlights",
                                hIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("projects", idx, "highlights", "")
                        }
                        text="Add Highlight"
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("projects", templates.project)}
                  text="Add Project"
                />
              </Section>

              {/* CERTIFICATIONS */}
              <Section
                title="Certifications"
                expanded={expandedSections.certifications}
                toggle={() => toggleSection("certifications")}
              >
                {resumeData.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("certifications", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Certification Name"
                        value={cert.name}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "name",
                            e.target.value,
                          )
                        }
                        placeholder="AWS Certified Solutions Architect"
                      />
                      <InputField
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "issuer",
                            e.target.value,
                          )
                        }
                        placeholder="Amazon Web Services"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Date Issued"
                        value={cert.date}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "date",
                            e.target.value,
                          )
                        }
                        placeholder="Jan 2023"
                      />
                      <InputField
                        label="Expiry Date"
                        value={cert.expiry_date}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "expiry_date",
                            e.target.value,
                          )
                        }
                        placeholder="Jan 2026"
                      />
                      <InputField
                        label="Credential ID"
                        value={cert.credential_id}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "credential_id",
                            e.target.value,
                          )
                        }
                        placeholder="ABC123XYZ"
                      />
                    </div>

                    <InputField
                      label="Verification URL"
                      value={cert.url}
                      onChange={(e) =>
                        updateArrayItem(
                          "certifications",
                          idx,
                          "url",
                          e.target.value,
                        )
                      }
                      placeholder="https://..."
                    />
                  </div>
                ))}
                <AddButton
                  onClick={() =>
                    addToArray("certifications", templates.certification)
                  }
                  text="Add Certification"
                />
              </Section>

              {/* LANGUAGES */}
              <Section
                title="Languages"
                expanded={expandedSections.languages}
                toggle={() => toggleSection("languages")}
              >
                {resumeData.languages.map((lang, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-3 items-end">
                    <InputField
                      label="Language"
                      value={lang.language}
                      onChange={(e) =>
                        updateArrayItem(
                          "languages",
                          idx,
                          "language",
                          e.target.value,
                        )
                      }
                      placeholder="English"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Proficiency"
                        value={lang.proficiency}
                        onChange={(e) =>
                          updateArrayItem(
                            "languages",
                            idx,
                            "proficiency",
                            e.target.value,
                          )
                        }
                        placeholder="Native"
                      />
                      <RemoveButton
                        onClick={() => removeFromArray("languages", idx)}
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("languages", templates.language)}
                  text="Add Language"
                />
              </Section>

              {/* AWARDS */}
              <Section
                title="Awards & Honors"
                expanded={expandedSections.awards}
                toggle={() => toggleSection("awards")}
              >
                {resumeData.awards.map((award, idx) => (
                  <div key={idx} className="flex gap-2 ">
                    <TextareaField
                      value={award}
                      onChange={(e) => {
                        const newAwards = [...resumeData.awards];
                        newAwards[idx] = e;
                        updateField("awards", newAwards);
                      }}
                      placeholder="Award name and description..."
                      // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                      rows="2"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("awards", idx)}
                    />
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("awards", "")}
                  text="Add Award"
                />
              </Section>

              {/* ACHIEVEMENTS */}
              <Section
                title="Key Achievements"
                expanded={expandedSections.achievements}
                toggle={() => toggleSection("achievements")}
              >
                {resumeData.achievements.map((achievement, idx) => (
                  <div key={idx} className="flex gap-2">
                    <TextareaField
                      value={achievement}
                      onChange={(e) => {
                        const newAchievements = [...resumeData.achievements];
                        newAchievements[idx] = e;
                        updateField("achievements", newAchievements);
                      }}
                      placeholder="Notable achievement..."
                      // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                      rows="2"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("achievements", idx)}
                    />
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("achievements", "")}
                  text="Add Achievement"
                />
              </Section>

              {/* VOLUNTEER */}
              <Section
                title="Volunteer Experience"
                expanded={expandedSections.volunteer}
                toggle={() => toggleSection("volunteer")}
              >
                {resumeData.volunteer.map((vol, idx) => (
                  <div
                    key={vol.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("volunteer", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Organization"
                        value={vol.organization}
                        onChange={(e) =>
                          updateArrayItem(
                            "volunteer",
                            idx,
                            "organization",
                            e.target.value,
                          )
                        }
                        placeholder="Non-Profit Name"
                      />
                      <InputField
                        label="Role"
                        value={vol.role}
                        onChange={(e) =>
                          updateArrayItem(
                            "volunteer",
                            idx,
                            "role",
                            e.target.value,
                          )
                        }
                        placeholder="Volunteer Position"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Start Date"
                        value={vol.date_range?.start || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "volunteer",
                            idx,
                            "date_range",
                            "start",
                            e.target.value,
                          )
                        }
                        placeholder="Jan 2022"
                      />
                      <InputField
                        label="End Date"
                        value={vol.date_range?.end || ""}
                        onChange={(e) =>
                          updateNestedObject(
                            "volunteer",
                            idx,
                            "date_range",
                            "end",
                            e.target.value,
                          )
                        }
                        placeholder="Present"
                      />
                    </div>

                    <TextareaField
                      label="Description"
                      value={vol.description}
                      onChange={(e) =>
                        updateArrayItem("volunteer", idx, "description", e)
                      }
                      placeholder="Volunteer work description..."
                      rows={3}
                    />

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Achievements
                      </label>
                      {vol.achievements?.map((ach, aIdx) => (
                        <div key={aIdx} className="flex gap-2">
                          <TextareaField
                            value={ach}
                            onChange={(e) =>
                              updateNestedArray(
                                "volunteer",
                                idx,
                                "achievements",
                                aIdx,
                                e,
                              )
                            }
                            placeholder="Achievement..."
                            // className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
                            rows="2"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "volunteer",
                                idx,
                                "achievements",
                                aIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("volunteer", idx, "achievements", "")
                        }
                        text="Add Achievement"
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("volunteer", templates.volunteer)}
                  text="Add Volunteer Experience"
                />
              </Section>

              {/* HOBBIES */}
              <Section
                title="Hobbies & Interests"
                expanded={expandedSections.hobbies}
                toggle={() => toggleSection("hobbies")}
              >
                {resumeData.hobbies.map((hobby, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-3 items-end">
                    <InputField
                      label="Hobby"
                      value={hobby.name}
                      onChange={(e) =>
                        updateArrayItem("hobbies", idx, "name", e.target.value)
                      }
                      placeholder="Photography"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Description"
                        value={hobby.description}
                        onChange={(e) =>
                          updateArrayItem(
                            "hobbies",
                            idx,
                            "description",
                            e.target.value,
                          )
                        }
                        placeholder="Brief description"
                      />
                      <RemoveButton
                        onClick={() => removeFromArray("hobbies", idx)}
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() => addToArray("hobbies", templates.hobby)}
                  text="Add Hobby"
                />
              </Section>

              {/* PUBLICATIONS */}
              <Section
                title="Publications"
                expanded={expandedSections.publications}
                toggle={() => toggleSection("publications")}
              >
                {resumeData.publications.map((pub, idx) => (
                  <div
                    key={pub.id}
                    className="p-4 bg-gray-50 rounded-xl space-y-3 relative"
                  >
                    <div className="absolute top-1 right-4">
                      <RemoveButton
                        onClick={() => removeFromArray("publications", idx)}
                      />
                    </div>

                    <InputField
                      label="Title"
                      value={pub.title}
                      onChange={(e) =>
                        updateArrayItem(
                          "publications",
                          idx,
                          "title",
                          e.target.value,
                        )
                      }
                      placeholder="Research Paper Title"
                    />

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Authors
                      </label>
                      {pub.authors?.map((author, aIdx) => (
                        <div key={aIdx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={author}
                            onChange={(e) =>
                              updateNestedArray(
                                "publications",
                                idx,
                                "authors",
                                aIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Author name"
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                          />
                          <RemoveButton
                            onClick={() =>
                              removeFromNestedArray(
                                "publications",
                                idx,
                                "authors",
                                aIdx,
                              )
                            }
                          />
                        </div>
                      ))}
                      <AddButton
                        onClick={() =>
                          addToNestedArray("publications", idx, "authors", "")
                        }
                        text="Add Author"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Venue"
                        value={pub.venue}
                        onChange={(e) =>
                          updateArrayItem(
                            "publications",
                            idx,
                            "venue",
                            e.target.value,
                          )
                        }
                        placeholder="Journal/Conference Name"
                      />
                      <InputField
                        label="Date"
                        value={pub.date}
                        onChange={(e) =>
                          updateArrayItem(
                            "publications",
                            idx,
                            "date",
                            e.target.value,
                          )
                        }
                        placeholder="2023"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="URL"
                        value={pub.url}
                        onChange={(e) =>
                          updateArrayItem(
                            "publications",
                            idx,
                            "url",
                            e.target.value,
                          )
                        }
                        placeholder="https://..."
                      />
                      <InputField
                        label="DOI"
                        value={pub.doi}
                        onChange={(e) =>
                          updateArrayItem(
                            "publications",
                            idx,
                            "doi",
                            e.target.value,
                          )
                        }
                        placeholder="10.1000/xyz123"
                      />
                    </div>
                  </div>
                ))}
                <AddButton
                  onClick={() =>
                    addToArray("publications", templates.publication)
                  }
                  text="Add Publication"
                />
              </Section>
            </div>

            {/* Right Panel - Live Preview */}
            {showPreview && (
              <div className="">
                <Motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="sticky top-[90px]"
                >
                  <div className="flex flex-col-reverse gap-2 sm:flex-col relative">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between px-3">
                        <h2 className="text-base sm:text-lg font-bold text-gray-700 flex items-center gap-2">
                          <Eye className="w-5 h-5 text-gray-600" />
                          Live Preview
                        </h2>
                        <button
                          onClick={handlePrint || handleFallbackPrint}
                          className="inline-flex items-center gap-2 px-3 py-2 text-purple-700 rounded-lg font-medium hover:bg-purple-200 transition-all text-sm"
                        >
                          <Printer className="w-4 h-4" />
                          Print
                        </button>
                      </div>

                      {/* Preview Container with Scale */}
                      <div className="bg-gray-100 rounded-xl overflow-auto scrollbar-hidden lg:h-[75vh]">
                        <div
                          className="origin-top m-3"
                          style={{
                            transform: `scale(${pageZoom})`,
                            width: `${pageZoom}%`,
                          }}
                        >
                          <div className=" p-[0.5in] border border-black/25 shadow-lg bg-white shadow-black/40  w-fit h-fit">
                            <div id="resume-print-area" ref={resumeRef}>
                              <SelectedTemplateComponent
                                resumeData={resumeData}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Template Info */}
                    <div className="text-purple-800 flex flex-col lg:flex-row items-start lg:items-center gap-3 lg:fixed lg:bottom-0 lg:right-0 p-3 bg-purple-50">
                      <div className="text-xs flex items-center gap-2">
                        <span className="font-semibold min-w-fit">
                          Active Template:
                        </span>
                        <span className="max-w-xs">
                          {
                            TEMPLATES.find((t) => t.id === selectedTemplate)
                              ?.name
                          }
                        </span>
                      </div>
                      <div className="hidden sm:block">|</div>
                      <div className="text-xs font-semibold flex items-center justify-start">
                        <p className="min-w-fit">Page Zoom:</p>
                        <input
                          type="range"
                          value={Math.round(pageZoom * 100)}
                          min={minZoom}
                          className="mx-2 "
                          onChange={(e) => setPageZoom(e.target.value / 100)}
                          step={1}
                        />
                        <input
                          type="number"
                          className="border border-gray-400 px-2 mr-1 max-w-fit"
                          value={Math.round(pageZoom * 100)}
                          min={minZoom}
                          max={100}
                          step={1}
                          onChange={(e) => {
                            let zoom = e.target.value;
                            if (zoom < minZoom) zoom = minZoom;
                            if (zoom > 100) zoom = 100;
                            setPageZoom(zoom / 100);
                          }}
                        />
                        <div>%</div>
                      </div>
                    </div>
                  </div>
                </Motion.div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #resume-print-area,
          #resume-print-area * {
            visibility: visible;
          }
          #resume-print-area {
            position: absolute;
            left: 0;
            top: 0;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
