import React from "react";
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from "lucide-react";

export default function ProfessionalResumeTemplate({ resumeData }) {
  const hasContent = (section) => {
    if (!section) return false;
    if (Array.isArray(section)) return section.length > 0;
    if (typeof section === "string") return section.trim().length > 0;
    if (typeof section === "object")
      return Object.values(section).some((v) =>
        Array.isArray(v) ? v.length : !!v,
      );
    return false;
  };

  const safeUrl = (url) => {
    if (!url) return "";
    try {
      const u = new URL(url, "https://example.com");
      if (!["http:", "https:"].includes(u.protocol)) return "#";
      return url.startsWith("http") ? url : `https://${url}`;
    } catch {
      return "#";
    }
  };

  const groupedSkills = (resumeData.skills || []).reduce((acc, s) => {
    const cat = s.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s);
    return acc;
  }, {});

  const groupedTools = (resumeData.tools || []).reduce((acc, t) => {
    const cat = t.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(t);
    return acc;
  }, {});

  const DateRange = ({ range }) => {
    if (!range?.start && !range?.end) return null;
    return (
      <span>
        {range.start}
        {range.start && (range.is_current || range.end) && " – "}
        {range.is_current ? "Present" : range.end}
      </span>
    );
  };

  const Section = ({ title, children }) => (
    <section className="mb-[12px]">
      <h2 className="text-[12px] font-semibold tracking-[0.1em] uppercase border-b border-black/50 pb-[1px] mb-[6px]">
        {title}
      </h2>
      {children}
    </section>
  );

  const EntryRow = ({ left, right }) => (
    <div className="flex justify-between gap-3">
      <div className="flex-1 min-w-0">{left}</div>
      <div className="w-[130px] text-right text-[11px] font-medium whitespace-nowrap">
        {right}
      </div>
    </div>
  );

  const ContactItem = ({ icon, children }) => (
    <span className="flex items-center gap-1 whitespace-nowrap">
      {icon}
      {children}
    </span>
  );

  return (
    <div className="resume-template bg-white text-black">
      <div className="w-[8.5in] mx-auto p-[0.5in] leading-[1.35]">
        {/* ================= HEADER ================= */}
        <header className="mb-[12px]">
          {resumeData.contact?.name && (
            <h1 className="text-[26px] font-bold tracking-wide leading-tight">
              {resumeData.contact.name}
            </h1>
          )}

          {resumeData.contact?.title && (
            <div className="text-[13px] font-medium mt-[1px]">
              {resumeData.contact.title}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-[1px] text-[11px] mt-[4px]">
            {resumeData.contact?.email && (
              <a href={`mailto:${resumeData.contact.email}`}>
                <ContactItem icon={<Mail size={12} />}>
                  {resumeData.contact.email}
                </ContactItem>
              </a>
            )}

            {resumeData.contact?.phones?.[0] && (
              <a
                href={`tel:${resumeData.contact.phones[0].replace(/\D/g, "")}`}
              >
                <ContactItem icon={<Phone size={12} />}>
                  {resumeData.contact.phones[0]}
                </ContactItem>
              </a>
            )}

            {resumeData.contact?.location && (
              <ContactItem icon={<MapPin size={12} />}>
                {resumeData.contact.location}
              </ContactItem>
            )}

            {resumeData.contact?.profiles?.map((p, i) => (
              <a key={i} href={safeUrl(p.url)}>
                <ContactItem
                  icon={
                    p.platform?.toLowerCase() === "linkedin" ? (
                      <Linkedin size={12} />
                    ) : p.platform?.toLowerCase() === "github" ? (
                      <Github size={12} />
                    ) : (
                      <Globe size={12} />
                    )
                  }
                >
                  {p.url.replace(/^https?:\/\//, "")}
                </ContactItem>
              </a>
            ))}
          </div>
        </header>

        {/* ================= SUMMARY ================= */}
        {hasContent(resumeData.summary) && (
          <Section title="Professional Summary">
            <p className="text-[11.5px] whitespace-pre-line">
              {resumeData.summary}
            </p>
          </Section>
        )}

        {/* ================= EXPERIENCE ================= */}
        {hasContent(resumeData.experience) && (
          <Section title="Professional Experience">
            <div className="space-y-[8px]">
              {resumeData.experience.map((job, i) => (
                <div key={job.id || i} className="break-inside-avoid">
                  <EntryRow
                    left={
                      <>
                        <div className="text-[13px] font-semibold">
                          {job.title}
                          {job.company && (
                            <span className="font-normal">
                              {" "}
                              — {job.company}
                            </span>
                          )}
                        </div>
                        {job.location && (
                          <div className="text-[11px] text-black/80">
                            {job.location}
                          </div>
                        )}
                      </>
                    }
                    right={<DateRange range={job.date_range} />}
                  />

                  {(job.description?.length > 0 ||
                    job.achievements?.length > 0) && (
                    <ul className="list-disc ml-[16px] text-[11.5px] mt-[2px] space-y-[1px]">
                      {[
                        ...(job.description || []),
                        ...(job.achievements || []),
                      ].map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ================= EDUCATION ================= */}
        {hasContent(resumeData.education) && (
          <Section title="Education">
            <div className="space-y-[8px]">
              {resumeData.education.map((edu, i) => (
                <div key={edu.id || i} className="break-inside-avoid">
                  <EntryRow
                    left={
                      <>
                        <div className="text-[13px] font-semibold">
                          {edu.degree}
                          {edu.field_of_study && ` in ${edu.field_of_study}`}
                        </div>
                        <div className="text-[11px] text-black/80">
                          {edu.institution}
                          {edu.city && `, ${edu.city}`}
                        </div>
                      </>
                    }
                    right={<DateRange range={edu.date_range} />}
                  />
                  {edu.gpa && (
                    <div className="text-[11.5px]">GPA: {edu.gpa}</div>
                  )}
                  {edu.coursework?.length > 0 && (
                    <div className="text-[11.5px]">
                      Coursework: {edu.coursework.join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ================= SKILLS ================= */}
        {hasContent(resumeData.skills) && (
          <Section title="Skills">
            {Object.entries(groupedSkills).map(([cat, skills]) => (
              <div key={cat} className="text-[11.5px]">
                <span className="font-semibold">{cat}:</span>{" "}
                {skills
                  .map((s) =>
                    s.proficiency ? `${s.name} (${s.proficiency})` : s.name,
                  )
                  .join(", ")}
              </div>
            ))}
          </Section>
        )}

        {/* ================= TOOLS ================= */}
        {hasContent(resumeData.tools) && (
          <Section title="Tools & Technologies">
            {Object.entries(groupedTools).map(([cat, tools]) => (
              <div key={cat} className="text-[11.5px]">
                <span className="font-semibold">{cat}:</span>{" "}
                {tools.map((t) => t.name).join(", ")}
              </div>
            ))}
          </Section>
        )}

        {/* ================= PROJECTS ================= */}
        {hasContent(resumeData.projects) && (
          <Section title="Projects">
            <div className="space-y-[8px]">
              {resumeData.projects.map((p, i) => (
                <div key={p.id || i} className="break-inside-avoid">
                  <EntryRow
                    left={
                      <div className="text-[13px] font-semibold">
                        {p.name}
                        {p.role && (
                          <span className="font-normal"> — {p.role}</span>
                        )}
                      </div>
                    }
                    right={<span className="text-[11px]">{p.date}</span>}
                  />
                  {p.description && (
                    <p className="text-[11.5px]">{p.description}</p>
                  )}
                  {p.technologies?.length > 0 && (
                    <p className="text-[11.5px]">
                      <span className="font-semibold">Technologies:</span>{" "}
                      {p.technologies.join(", ")}
                    </p>
                  )}
                  {p.highlights?.length > 0 && (
                    <ul className="list-disc ml-[16px] text-[11.5px]">
                      {p.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ================= CERTIFICATIONS ================= */}
        {hasContent(resumeData.certifications) && (
          <Section title="Certifications">
            {resumeData.certifications.map((c, i) => (
              <div key={i} className="text-[11.5px]">
                <span className="font-semibold">{c.name}</span>
                {c.issuer && ` — ${c.issuer}`}
                {c.date && ` (${c.date})`}
              </div>
            ))}
          </Section>
        )}

        {/* ================= PUBLICATIONS ================= */}
        {hasContent(resumeData.publications) && (
          <Section title="Publications">
            {resumeData.publications.map((p, i) => (
              <p key={i} className="text-[11.5px]">
                {p.authors?.join(", ")}. <i>{p.title}</i>. {p.venue}. {p.date}.
              </p>
            ))}
          </Section>
        )}

        {/* ================= VOLUNTEER ================= */}
        {hasContent(resumeData.volunteer) && (
          <Section title="Volunteer Experience">
            {resumeData.volunteer.map((v, i) => (
              <div key={i}>
                <EntryRow
                  left={
                    <div className="text-[12px] font-semibold">
                      {v.role} {v.organization && `— ${v.organization}`}
                    </div>
                  }
                  right={<DateRange range={v.date_range} />}
                />
                {v.description && (
                  <p className="text-[11.5px]">{v.description}</p>
                )}
              </div>
            ))}
          </Section>
        )}

        {/* ================= LANGUAGES ================= */}
        {hasContent(resumeData.languages) && (
          <Section title="Languages">
            <p className="text-[11.5px]">
              {resumeData.languages
                .map((l) =>
                  l.proficiency
                    ? `${l.language} (${l.proficiency})`
                    : l.language,
                )
                .join(", ")}
            </p>
          </Section>
        )}

        {/* ================= AWARDS ================= */}
        {hasContent(resumeData.awards) && (
          <Section title="Awards & Honors">
            <ul className="list-disc ml-[16px] text-[11.5px]">
              {resumeData.awards.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </Section>
        )}

        {/* ================= ACHIEVEMENTS ================= */}
        {hasContent(resumeData.achievements) && (
          <Section title="Key Achievements">
            <ul className="list-disc ml-[16px] text-[11.5px]">
              {resumeData.achievements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </Section>
        )}

        {/* ================= INTERESTS ================= */}
        {hasContent(resumeData.hobbies) && (
          <Section title="Interests">
            <p className="text-[11.5px]">
              {resumeData.hobbies
                .map((h) =>
                  h.description ? `${h.name} (${h.description})` : h.name,
                )
                .join(", ")}
            </p>
          </Section>
        )}
      </div>

      <style>{`
        .resume-template {
          font-family: Georgia, "Times New Roman", serif;
        }

        @media print {
          svg {
            display: none;
          }
          a {
            color: black !important;
            text-decoration: none !important;
          }
          @page {
            size: letter;
            margin: 0in;
          }
          /*
           * break-inside-avoid on ENTRIES only (individual job/edu/project divs).
           * Sections intentionally allowed to break — prevents whole-section jumps.
           */
          .break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          section {
            break-inside: auto;
            page-break-inside: auto;
          }
          p, li {
            orphans: 3;
            widows: 3;
          }
        }
      `}</style>
    </div>
  );
}
