"use client";

import { useEffect, useState } from "react";
import {
  Section,
  InputField,
  TextareaField,
  AddButton,
  RemoveButton,
  ActionButton,
  FileUploadButton,
} from "@/components/ui/resume_editor_components";
import { getUserProfileFromLocalStorage } from "@/lib/auth";
import Header from "@/components/layout/header";
import { useRouter } from "next/navigation";
import { BackButton } from "@/components/ui/components";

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
// Fully Initialized Resume Data (matches Pydantic schema)
// ---------------------------
const initialResumeData = {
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

// ---------------------------
// Main Component
// ---------------------------
export default function ResumeParserPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = getUserProfileFromLocalStorage();
    u.then((profile) => {
      if (profile) {
        setUser(profile);
      }
    });
  }, []);

  const [resumeData, setResumeData] = useState(initialResumeData);
  const [expandedSections, setExpandedSections] = useState({
    contact: true,
    summary: true,
    experience: true,
    education: true,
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
  // Simplified Change Handlers
  // ---------------------------

  // Handle simple field changes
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

  // Handle array item changes
  const updateArrayItem = (section, index, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  // Handle nested array changes (e.g., job.description[0])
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

  // Handle nested object changes (e.g., job.date_range.start)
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

  // ---------------------------
  // Add/Remove Handlers
  // ---------------------------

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
  // Templates for new items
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

  // ---------------------------
  // Main JSX
  // ---------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <Header user={user} />
      <div className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <BackButton returnTo="Home" onClick={() => router.push("/")} />
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Resume Builder
            </h1>
            <p className="text-gray-600">
              Build and manage your professional resume
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex justify-center gap-4 mb-6">
            <FileUploadButton text="Upload Resume" onChange={() => {}} />
            {/* <ActionButton text="Export JSON" />
            <ActionButton text="Generate Resume" /> */}
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Form Editor */}
            <div className="lg:col-span-2 space-y-4">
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
                    onChange={(v) => updateField("contact.name", v)}
                    placeholder="John Doe"
                  />
                  <InputField
                    label="Title"
                    value={resumeData.contact.title}
                    onChange={(v) => updateField("contact.title", v)}
                    placeholder="Software Engineer"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Email"
                    value={resumeData.contact.email}
                    onChange={(v) => updateField("contact.email", v)}
                    placeholder="john@example.com"
                  />
                  <InputField
                    label="Location"
                    value={resumeData.contact.location}
                    onChange={(v) => updateField("contact.location", v)}
                    placeholder="San Francisco, CA"
                  />
                </div>

                {/* Phone Numbers */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Phone Numbers
                  </label>
                  {resumeData.contact.phones.map((phone, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => {
                          const newPhones = [...resumeData.contact.phones];
                          newPhones[idx] = e.target.value;
                          updateField("contact.phones", newPhones);
                        }}
                        placeholder="+1 (555) 123-4567"
                        className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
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
                      <input
                        type="text"
                        value={profile.platform}
                        onChange={(e) => {
                          const newProfiles = [...resumeData.contact.profiles];
                          newProfiles[idx].platform = e.target.value;
                          updateField("contact.profiles", newProfiles);
                        }}
                        placeholder="LinkedIn"
                        className="px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
                      />
                      <div className="flex gap-2">
                        <input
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
                          className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none transition"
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
                  onChange={(v) => updateField("summary", v)}
                  placeholder="Brief professional summary..."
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("experience", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Job Title"
                        value={job.title}
                        onChange={(v) =>
                          updateArrayItem("experience", idx, "title", v)
                        }
                        placeholder="Senior Developer"
                      />
                      <InputField
                        label="Company"
                        value={job.company}
                        onChange={(v) =>
                          updateArrayItem("experience", idx, "company", v)
                        }
                        placeholder="Tech Corp"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Location"
                        value={job.location}
                        onChange={(v) =>
                          updateArrayItem("experience", idx, "location", v)
                        }
                        placeholder="New York, NY"
                      />
                      <InputField
                        label="Start Date"
                        value={job.date_range?.start || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "experience",
                            idx,
                            "date_range",
                            "start",
                            v,
                          )
                        }
                        placeholder="Jan 2020"
                      />
                      <InputField
                        label="End Date"
                        value={job.date_range?.end || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "experience",
                            idx,
                            "date_range",
                            "end",
                            v,
                          )
                        }
                        placeholder="Present"
                      />
                    </div>

                    {/* Responsibilities */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Responsibilities
                      </label>
                      {job.description?.map((desc, dIdx) => (
                        <div key={dIdx} className="flex gap-2 mb-2">
                          <textarea
                            value={desc}
                            onChange={(e) =>
                              updateNestedArray(
                                "experience",
                                idx,
                                "description",
                                dIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Describe your responsibility..."
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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

                    {/* Achievements */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Key Achievements
                      </label>
                      {job.achievements?.map((ach, aIdx) => (
                        <div key={aIdx} className="flex gap-2 mb-2">
                          <textarea
                            value={ach}
                            onChange={(e) =>
                              updateNestedArray(
                                "experience",
                                idx,
                                "achievements",
                                aIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Key achievement..."
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("education", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Institution"
                        value={edu.institution}
                        onChange={(v) =>
                          updateArrayItem("education", idx, "institution", v)
                        }
                        placeholder="University Name"
                      />
                      <InputField
                        label="City"
                        value={edu.city}
                        onChange={(v) =>
                          updateArrayItem("education", idx, "city", v)
                        }
                        placeholder="Boston, MA"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Degree"
                        value={edu.degree}
                        onChange={(v) =>
                          updateArrayItem("education", idx, "degree", v)
                        }
                        placeholder="Bachelor of Science"
                      />
                      <InputField
                        label="Field of Study"
                        value={edu.field_of_study}
                        onChange={(v) =>
                          updateArrayItem("education", idx, "field_of_study", v)
                        }
                        placeholder="Computer Science"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Start Date"
                        value={edu.date_range?.start || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "education",
                            idx,
                            "date_range",
                            "start",
                            v,
                          )
                        }
                        placeholder="Sep 2016"
                      />
                      <InputField
                        label="End Date"
                        value={edu.date_range?.end || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "education",
                            idx,
                            "date_range",
                            "end",
                            v,
                          )
                        }
                        placeholder="May 2020"
                      />
                      <InputField
                        label="GPA"
                        value={edu.gpa}
                        onChange={(v) =>
                          updateArrayItem("education", idx, "gpa", v)
                        }
                        placeholder="3.8/4.0"
                      />
                    </div>

                    {/* Coursework */}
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
                      onChange={(v) =>
                        updateArrayItem("skills", idx, "name", v)
                      }
                      placeholder="JavaScript"
                    />
                    <InputField
                      label="Category"
                      value={skill.category}
                      onChange={(v) =>
                        updateArrayItem("skills", idx, "category", v)
                      }
                      placeholder="Programming"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Proficiency"
                        value={skill.proficiency}
                        onChange={(v) =>
                          updateArrayItem("skills", idx, "proficiency", v)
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
                      onChange={(v) => updateArrayItem("tools", idx, "name", v)}
                      placeholder="Docker"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Category"
                        value={tool.category}
                        onChange={(v) =>
                          updateArrayItem("tools", idx, "category", v)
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("projects", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Project Name"
                        value={project.name}
                        onChange={(v) =>
                          updateArrayItem("projects", idx, "name", v)
                        }
                        placeholder="E-commerce Platform"
                      />
                      <InputField
                        label="Role"
                        value={project.role}
                        onChange={(v) =>
                          updateArrayItem("projects", idx, "role", v)
                        }
                        placeholder="Lead Developer"
                      />
                    </div>

                    <TextareaField
                      label="Description"
                      value={project.description}
                      onChange={(v) =>
                        updateArrayItem("projects", idx, "description", v)
                      }
                      placeholder="Project description..."
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Date"
                        value={project.date}
                        onChange={(v) =>
                          updateArrayItem("projects", idx, "date", v)
                        }
                        placeholder="2023"
                      />
                      <InputField
                        label="URL"
                        value={project.url}
                        onChange={(v) =>
                          updateArrayItem("projects", idx, "url", v)
                        }
                        placeholder="https://..."
                      />
                      <InputField
                        label="GitHub"
                        value={project.github}
                        onChange={(v) =>
                          updateArrayItem("projects", idx, "github", v)
                        }
                        placeholder="github.com/..."
                      />
                    </div>

                    {/* Technologies */}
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
                            placeholder="React, Node.js, MongoDB"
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

                    {/* Highlights */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Key Highlights
                      </label>
                      {project.highlights?.map((highlight, hIdx) => (
                        <div key={hIdx} className="flex gap-2 mb-2">
                          <textarea
                            value={highlight}
                            onChange={(e) =>
                              updateNestedArray(
                                "projects",
                                idx,
                                "highlights",
                                hIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Achievement or feature..."
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("certifications", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Certification Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateArrayItem("certifications", idx, "name", v)
                        }
                        placeholder="AWS Certified Solutions Architect"
                      />
                      <InputField
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateArrayItem("certifications", idx, "issuer", v)
                        }
                        placeholder="Amazon Web Services"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <InputField
                        label="Date Issued"
                        value={cert.date}
                        onChange={(v) =>
                          updateArrayItem("certifications", idx, "date", v)
                        }
                        placeholder="Jan 2023"
                      />
                      <InputField
                        label="Expiry Date"
                        value={cert.expiry_date}
                        onChange={(v) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "expiry_date",
                            v,
                          )
                        }
                        placeholder="Jan 2026"
                      />
                      <InputField
                        label="Credential ID"
                        value={cert.credential_id}
                        onChange={(v) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "credential_id",
                            v,
                          )
                        }
                        placeholder="ABC123XYZ"
                      />
                    </div>

                    <InputField
                      label="Verification URL"
                      value={cert.url}
                      onChange={(v) =>
                        updateArrayItem("certifications", idx, "url", v)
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
                      onChange={(v) =>
                        updateArrayItem("languages", idx, "language", v)
                      }
                      placeholder="English"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Proficiency"
                        value={lang.proficiency}
                        onChange={(v) =>
                          updateArrayItem("languages", idx, "proficiency", v)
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
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={award}
                      onChange={(e) => {
                        const newAwards = [...resumeData.awards];
                        newAwards[idx] = e.target.value;
                        updateField("awards", newAwards);
                      }}
                      placeholder="Award name and description..."
                      className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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
                  <div key={idx} className="flex gap-2 mb-2">
                    <textarea
                      value={achievement}
                      onChange={(e) => {
                        const newAchievements = [...resumeData.achievements];
                        newAchievements[idx] = e.target.value;
                        updateField("achievements", newAchievements);
                      }}
                      placeholder="Notable achievement..."
                      className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("publications", idx)}
                      />
                    </div>

                    <InputField
                      label="Title"
                      value={pub.title}
                      onChange={(v) =>
                        updateArrayItem("publications", idx, "title", v)
                      }
                      placeholder="Research Paper Title"
                    />

                    {/* Authors */}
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
                        onChange={(v) =>
                          updateArrayItem("publications", idx, "venue", v)
                        }
                        placeholder="Journal/Conference Name"
                      />
                      <InputField
                        label="Date"
                        value={pub.date}
                        onChange={(v) =>
                          updateArrayItem("publications", idx, "date", v)
                        }
                        placeholder="2023"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="URL"
                        value={pub.url}
                        onChange={(v) =>
                          updateArrayItem("publications", idx, "url", v)
                        }
                        placeholder="https://..."
                      />
                      <InputField
                        label="DOI"
                        value={pub.doi}
                        onChange={(v) =>
                          updateArrayItem("publications", idx, "doi", v)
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
                    <div className="absolute top-2 right-2">
                      <RemoveButton
                        onClick={() => removeFromArray("volunteer", idx)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Organization"
                        value={vol.organization}
                        onChange={(v) =>
                          updateArrayItem("volunteer", idx, "organization", v)
                        }
                        placeholder="Non-Profit Name"
                      />
                      <InputField
                        label="Role"
                        value={vol.role}
                        onChange={(v) =>
                          updateArrayItem("volunteer", idx, "role", v)
                        }
                        placeholder="Volunteer Position"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InputField
                        label="Start Date"
                        value={vol.date_range?.start || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "volunteer",
                            idx,
                            "date_range",
                            "start",
                            v,
                          )
                        }
                        placeholder="Jan 2022"
                      />
                      <InputField
                        label="End Date"
                        value={vol.date_range?.end || ""}
                        onChange={(v) =>
                          updateNestedObject(
                            "volunteer",
                            idx,
                            "date_range",
                            "end",
                            v,
                          )
                        }
                        placeholder="Present"
                      />
                    </div>

                    <TextareaField
                      label="Description"
                      value={vol.description}
                      onChange={(v) =>
                        updateArrayItem("volunteer", idx, "description", v)
                      }
                      placeholder="Volunteer work description..."
                    />

                    {/* Achievements */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Achievements
                      </label>
                      {vol.achievements?.map((ach, aIdx) => (
                        <div key={aIdx} className="flex gap-2 mb-2">
                          <textarea
                            value={ach}
                            onChange={(e) =>
                              updateNestedArray(
                                "volunteer",
                                idx,
                                "achievements",
                                aIdx,
                                e.target.value,
                              )
                            }
                            placeholder="Achievement..."
                            className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-200 outline-none resize-none transition"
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
                      onChange={(v) =>
                        updateArrayItem("hobbies", idx, "name", v)
                      }
                      placeholder="Photography"
                    />
                    <div className="flex gap-2 items-center">
                      <InputField
                        label="Description"
                        value={hobby.description}
                        onChange={(v) =>
                          updateArrayItem("hobbies", idx, "description", v)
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
            </div>

            {/* Right Panel - Preview */}
            <div className="lg:col-span-1">
              <div className="sticky top-22 bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Resume Preview
                </h2>
                <div className="bg-gray-50 rounded-xl p-6 min-h-[600px] flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg
                      className="w-24 h-24 mx-auto mb-4 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-lg font-medium">Upload a resume</p>
                    <p className="text-sm mt-2">
                      or fill in the form to see preview
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
