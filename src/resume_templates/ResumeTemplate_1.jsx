import React from "react";
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from "lucide-react";

/**
 * ATS-Compatible Resume Template Component
 *
 * Features:
 * - Single column layout (ATS-friendly)
 * - US Letter size optimized (8.5" × 11")
 * - System fonts for maximum compatibility
 * - Auto-hides empty sections
 * - Print-ready with proper page breaks
 * - Semantic HTML for ATS parsing
 * - Black & white professional design
 */
export default function ResumeTemplate_1({ resumeData }) {
  // Helper to check if section has content
  const hasContent = (section) => {
    if (Array.isArray(section)) return section.length > 0;
    if (typeof section === "string") return section.trim().length > 0;
    if (typeof section === "object" && section !== null) {
      return Object.values(section).some((val) => {
        if (Array.isArray(val)) return val.length > 0;
        if (typeof val === "string") return val.trim().length > 0;
        return !!val;
      });
    }
    return false;
  };

  // Ensure a URL has a valid protocol prefix
  const safeUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `https://${url}`;
  };

  // Group skills by category
  const groupedSkills = resumeData.skills.reduce((acc, skill) => {
    const category = skill.category || "Other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {});

  // Group tools by category
  const groupedTools = resumeData.tools.reduce((acc, tool) => {
    const category = tool.category || "Other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(tool);
    return acc;
  }, {});

  return (
    <div className="resume-template bg-white text-black font-serif">
      {/* Page Container - US Letter dimensions */}
      <div className="w-[8.5in] mx-auto p-[0.5in]">
        {/* HEADER / CONTACT SECTION */}
        <header className="mb-2 pb-1">
          {/* Name */}
          {resumeData.contact?.name && (
            <h1 className="text-3xl font-bold uppercase tracking-wide mb-1">
              {resumeData.contact.name}
            </h1>
          )}

          {/* Title */}
          {resumeData.contact?.title && (
            <p className="text-lg font-semibold mb-[6px]">
              {resumeData.contact.title}
            </p>
          )}

          {/* Contact Information */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {resumeData.contact?.email && (
              <a
                href={`mailto:${resumeData.contact.email}`}
                className="flex items-center gap-1 text-black hover:text-blue-600 transition-colors no-underline print:text-black"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{resumeData.contact.email}</span>
              </a>
            )}

            {resumeData.contact?.phones?.map((phone, idx) => (
              <a
                key={idx}
                href={`tel:${phone.replace(/\D/g, "")}`}
                className="flex items-center gap-1 text-black hover:text-blue-600 transition-colors no-underline print:text-black"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{phone}</span>
              </a>
            ))}

            {resumeData.contact?.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{resumeData.contact.location}</span>
              </div>
            )}

            {resumeData.contact?.profiles?.map((profile, idx) => (
              <a
                key={idx}
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-black hover:text-blue-600 transition-colors no-underline print:text-black"
              >
                {profile.platform?.toLowerCase() === "linkedin" && (
                  <Linkedin className="w-3.5 h-3.5" />
                )}
                {profile.platform?.toLowerCase() === "github" && (
                  <Github className="w-3.5 h-3.5" />
                )}
                {!["linkedin", "github"].includes(
                  profile.platform?.toLowerCase(),
                ) && <Globe className="w-3.5 h-3.5" />}
                <span className="truncate max-w-[200px]">
                  {profile.url?.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </span>
              </a>
            ))}
          </div>
        </header>

        {/* PROFESSIONAL SUMMARY */}
        {hasContent(resumeData.summary) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Professional Summary
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line">
              {resumeData.summary}
            </p>
          </section>
        )}

        {/* WORK EXPERIENCE */}
        {hasContent(resumeData.experience) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Professional Experience
            </h2>
            <div className="space-y-[1px]">
              {resumeData.experience.map((job, idx) => (
                <div key={job.id || idx} className="break-inside-avoid">
                  {/* Job Title & Company */}
                  <div className="flex justify-between items-baseline mb-1">
                    <div>
                      <h3 className="text-base font-bold">
                        {job.title}
                        {job.company && (
                          <span className="font-normal"> — {job.company}</span>
                        )}
                      </h3>
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap ml-4">
                      {job.date_range?.start && job.date_range?.end && (
                        <span>
                          {job.date_range.start} –{" "}
                          {job.date_range.is_current
                            ? "Present"
                            : job.date_range.end}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Location */}
                  {job.location && (
                    <p className="text-sm italic mb-[6px]">{job.location}</p>
                  )}

                  {/* Responsibilities */}
                  {job.description?.length > 0 && (
                    <ul className="list-disc ml-5 space-y-[1px] text-sm">
                      {job.description.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Key Achievements */}
                  {job.achievements?.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-semibold mb-1">
                        Key Achievements:
                      </p>
                      <ul className="list-disc ml-5 space-y-[1px] text-sm">
                        {job.achievements.map((achievement, i) => (
                          <li key={i} className="leading-relaxed">
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* EDUCATION */}
        {hasContent(resumeData.education) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Education
            </h2>
            <div className="space-y-[1px]">
              {resumeData.education.map((edu, idx) => (
                <div key={edu.id || idx} className="break-inside-avoid">
                  {/* Degree & Institution */}
                  <div className="flex justify-between items-baseline mb-1">
                    <div>
                      <h3 className="text-base font-bold">
                        {edu.degree}
                        {edu.field_of_study && (
                          <span className="font-normal">
                            {" "}
                            in {edu.field_of_study}
                          </span>
                        )}
                      </h3>
                      {edu.institution && (
                        <p className="text-sm font-semibold">
                          {edu.institution}
                          {edu.city && <span>, {edu.city}</span>}
                        </p>
                      )}
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap ml-4">
                      {edu.date_range?.start && edu.date_range?.end && (
                        <span>
                          {edu.date_range.start} –{" "}
                          {edu.date_range.is_current
                            ? "Present"
                            : edu.date_range.end}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* GPA */}
                  {edu.gpa && (
                    <p className="text-sm">
                      <span className="font-semibold">GPA:</span> {edu.gpa}
                    </p>
                  )}

                  {/* Relevant Coursework */}
                  {edu.coursework?.length > 0 && (
                    <p className="text-sm mt-1">
                      <span className="font-semibold">
                        Relevant Coursework:
                      </span>{" "}
                      {edu.coursework.join(", ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SKILLS */}
        {hasContent(resumeData.skills) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Skills
            </h2>
            <div className="space-y-[1px]">
              {Object.entries(groupedSkills).map(([category, skills]) => (
                <div key={category} className="text-sm">
                  <span className="font-semibold">{category}:</span>{" "}
                  {skills
                    .map((skill) => {
                      if (skill.proficiency) {
                        return `${skill.name} (${skill.proficiency})`;
                      }
                      return skill.name;
                    })
                    .join(", ")}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TOOLS & TECHNOLOGIES */}
        {hasContent(resumeData.tools) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Tools & Technologies
            </h2>
            <div className="space-y-[1px]">
              {Object.entries(groupedTools).map(([category, tools]) => (
                <div key={category} className="text-sm">
                  <span className="font-semibold">{category}:</span>{" "}
                  {tools.map((tool) => tool.name).join(", ")}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PROJECTS */}
        {hasContent(resumeData.projects) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Projects
            </h2>
            <div className="space-y-[1px]">
              {resumeData.projects.map((project, idx) => (
                <div key={project.id || idx} className="break-inside-avoid">
                  {/* Project Name */}
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-base font-bold">
                      {project.name}
                      {project.role && (
                        <span className="font-normal"> — {project.role}</span>
                      )}
                    </h3>
                    {project.date && (
                      <span className="text-sm font-semibold whitespace-nowrap ml-4">
                        {project.date}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="text-sm mb-1 leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  {/* Technologies */}
                  {project.technologies?.length > 0 && (
                    <p className="text-sm">
                      <span className="font-semibold">Technologies:</span>{" "}
                      {project.technologies.join(", ")}
                    </p>
                  )}

                  {/* Highlights */}
                  {project.highlights?.length > 0 && (
                    <ul className="list-disc ml-5 space-y-[1px] text-sm mt-1">
                      {project.highlights.map((highlight, i) => (
                        <li key={i} className="leading-relaxed">
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Links */}
                  <div className="flex gap-4 text-sm mt-1">
                    {project.url && (
                      <span>
                        <span className="font-semibold">URL:</span>{" "}
                        <a
                          href={safeUrl(project.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:text-blue-600 transition-colors no-underline print:text-black"
                        >
                          {project.url.replace(/^https?:\/\//, "")}
                        </a>
                      </span>
                    )}
                    {project.github && (
                      <span>
                        <span className="font-semibold">GitHub:</span>{" "}
                        <a
                          href={
                            project.github.startsWith("http")
                              ? project.github
                              : `https://${project.github}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:text-blue-600 transition-colors no-underline print:text-black"
                        >
                          {project.github.replace(/^https?:\/\//, "")}
                        </a>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}
        {hasContent(resumeData.certifications) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Certifications
            </h2>
            <div className="space-y-1">
              {resumeData.certifications.map((cert, idx) => (
                <div key={cert.id || idx} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline">
                    <div>
                      <h3 className="text-base font-bold">{cert.name}</h3>
                      {cert.issuer && (
                        <p className="text-sm font-semibold">{cert.issuer}</p>
                      )}
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap ml-4">
                      {cert.date && <span>{cert.date}</span>}
                      {cert.expiry_date && <span> – {cert.expiry_date}</span>}
                    </div>
                  </div>
                  {cert.credential_id && (
                    <p className="text-sm">
                      <span className="font-semibold">Credential ID:</span>{" "}
                      {cert.credential_id}
                    </p>
                  )}
                  {cert.url && (
                    <p className="text-sm">
                      <span className="font-semibold">Verify:</span>{" "}
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-black hover:text-blue-600 transition-colors no-underline print:text-black"
                      >
                        {cert.url.replace(/^https?:\/\//, "")}
                      </a>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PUBLICATIONS */}
        {hasContent(resumeData.publications) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Publications
            </h2>
            <div className="space-y-1">
              {resumeData.publications.map((pub, idx) => (
                <div key={pub.id || idx} className="break-inside-avoid text-sm">
                  <p className="leading-relaxed">
                    {pub.authors?.length > 0 && (
                      <span className="font-semibold">
                        {pub.authors.join(", ")}.{" "}
                      </span>
                    )}
                    {pub.title && (
                      <span className="italic">&quot;{pub.title}.&quot;</span>
                    )}{" "}
                    {pub.venue && <span>{pub.venue}.</span>}{" "}
                    {pub.date && <span>{pub.date}.</span>}
                    {pub.doi && (
                      <>
                        {" "}
                        DOI:{" "}
                        <a
                          href={`https://doi.org/${pub.doi}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:text-blue-600 transition-colors no-underline print:text-black"
                        >
                          {pub.doi}
                        </a>
                      </>
                    )}
                    {pub.url && (
                      <>
                        {" "}
                        <a
                          href={pub.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:text-blue-600 transition-colors no-underline print:text-black"
                        >
                          [Link]
                        </a>
                      </>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* VOLUNTEER EXPERIENCE */}
        {hasContent(resumeData.volunteer) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Volunteer Experience
            </h2>
            <div className="space-y-[1px]">
              {resumeData.volunteer.map((vol, idx) => (
                <div key={vol.id || idx} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <div>
                      <h3 className="text-base font-bold">
                        {vol.role}
                        {vol.organization && (
                          <span className="font-normal">
                            {" "}
                            — {vol.organization}
                          </span>
                        )}
                      </h3>
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap ml-4">
                      {vol.date_range?.start && vol.date_range?.end && (
                        <span>
                          {vol.date_range.start} –{" "}
                          {vol.date_range.is_current
                            ? "Present"
                            : vol.date_range.end}
                        </span>
                      )}
                    </div>
                  </div>

                  {vol.description && (
                    <p className="text-sm mb-[6px] leading-relaxed">
                      {vol.description}
                    </p>
                  )}

                  {vol.achievements?.length > 0 && (
                    <ul className="list-disc ml-5 space-y-[1px] text-sm">
                      {vol.achievements.map((achievement, i) => (
                        <li key={i} className="leading-relaxed">
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* LANGUAGES */}
        {hasContent(resumeData.languages) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Languages
            </h2>
            <p className="text-sm">
              {resumeData.languages
                .map((lang) => {
                  if (lang.proficiency) {
                    return `${lang.language} (${lang.proficiency})`;
                  }
                  return lang.language;
                })
                .join(", ")}
            </p>
          </section>
        )}

        {/* AWARDS & HONORS */}
        {hasContent(resumeData.awards) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Awards & Honors
            </h2>
            <ul className="list-disc ml-5 space-y-[1px] text-sm">
              {resumeData.awards.map((award, idx) => (
                <li key={idx} className="leading-relaxed">
                  {award}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* KEY ACHIEVEMENTS */}
        {hasContent(resumeData.achievements) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Key Achievements
            </h2>
            <ul className="list-disc ml-5 space-y-[1px] text-sm">
              {resumeData.achievements.map((achievement, idx) => (
                <li key={idx} className="leading-relaxed">
                  {achievement}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* HOBBIES & INTERESTS */}
        {hasContent(resumeData.hobbies) && (
          <section className="mb-2">
            <h2 className="text-xl font-bold uppercase border-b border-black pb-1 mb-[6px]">
              Interests
            </h2>
            <p className="text-sm">
              {resumeData.hobbies
                .map((hobby) => {
                  if (hobby.description) {
                    return `${hobby.name} (${hobby.description})`;
                  }
                  return hobby.name;
                })
                .join(", ")}
            </p>
          </section>
        )}
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .resume-template {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          /*
           * break-inside-avoid ONLY on individual entries (job, edu, project, cert).
           * Do NOT apply to <section> — that causes whole sections to jump pages.
           * The .break-inside-avoid class is placed on per-entry divs in the JSX.
           */
          .break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          /* Sections CAN break across pages — entries inside them cannot */
          section {
            break-inside: auto;
            page-break-inside: auto;
          }

          /* Orphan and widow control — only on text nodes */
          p, li {
            orphans: 3;
            widows: 3;
          }

          /* SVG icons render correctly in print and PDF — do not hide them */

          a {
            color: black !important;
            text-decoration: none !important;
          }

          @page {
            margin: 0in;
            size: letter;
          }
        }

        .resume-template {
          font-family: "Times New Roman", Times, serif;
        }

        a {
          color: inherit;
          text-decoration: none;
        }

        a:hover {
          color: #2563eb;
        }
      `}</style>
    </div>
  );
}
