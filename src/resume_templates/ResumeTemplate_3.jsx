import React from "react";
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from "lucide-react";

export default function ResumeTemplate_3({ resumeData }) {
  const hasContent = (section) => {
    if (!section) return false;
    if (Array.isArray(section)) return section.length > 0;
    if (typeof section === "string") return section.trim().length > 0;
    if (typeof section === "object") {
      return Object.values(section).some((v) =>
        Array.isArray(v) ? v.length > 0 : !!v,
      );
    }
    return false;
  };

  const sanitizeUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `https://${url}`;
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
        {range.start} – {range.is_current ? "Present" : range.end}
      </span>
    );
  };

  const Section = ({ title, children }) => (
    <section className="mb-[14px] break-inside-avoid">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] border-b border-black/70 pb-[2px] mb-[6px]">
        {title}
      </h2>
      {children}
    </section>
  );

  const EntryRow = ({ left, right }) => (
    <div className="flex justify-between gap-3">
      <div className="flex-1 min-w-0">{left}</div>
      <div className="text-[11px] whitespace-nowrap text-right font-medium">
        {right}
      </div>
    </div>
  );

  return (
    <div className="resume-template bg-white text-black">
      <div className="w-[8.5in] min-h-[11in] mx-auto p-[0.5in]">
        {/* HEADER */}
        <header className="mb-[12px]">
          {resumeData.contact?.name && (
            <h1 className="text-[24px] font-bold tracking-wide leading-tight">
              {resumeData.contact.name}
            </h1>
          )}

          {resumeData.contact?.title && (
            <p className="text-[13px] font-medium mt-[2px]">
              {resumeData.contact.title}
            </p>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-[1px] text-[11px] mt-[4px]">
            {resumeData.contact?.email && (
              <a
                href={`mailto:${resumeData.contact.email}`}
                className="flex items-center gap-1"
              >
                <Mail size={11} /> {resumeData.contact.email}
              </a>
            )}

            {resumeData.contact?.phones?.map((phone, idx) => (
              <a
                key={idx}
                href={`tel:${phone.replace(/\D/g, "")}`}
                className="flex items-center gap-1"
              >
                <Phone size={11} /> {phone}
              </a>
            ))}

            {resumeData.contact?.location && (
              <span className="flex items-center gap-1">
                <MapPin size={11} /> {resumeData.contact.location}
              </span>
            )}

            {resumeData.contact?.profiles?.map((p, i) => (
              <a
                key={i}
                href={sanitizeUrl(p.url)}
                className="flex items-center gap-1"
              >
                {p.platform?.toLowerCase() === "linkedin" && (
                  <Linkedin size={11} />
                )}
                {p.platform?.toLowerCase() === "github" && <Github size={11} />}
                {!["linkedin", "github"].includes(
                  p.platform?.toLowerCase(),
                ) && <Globe size={11} />}
                {p.url.replace(/^https?:\/\//, "")}
              </a>
            ))}
          </div>
        </header>

        {/* GRID */}
        <div className="grid grid-cols-[2fr_1fr] gap-[14px]">
          {/* LEFT COLUMN */}
          <div>
            {hasContent(resumeData.summary) && (
              <Section title="Summary">
                <p className="text-[11.5px] leading-[1.4] whitespace-pre-line">
                  {resumeData.summary}
                </p>
              </Section>
            )}

            {hasContent(resumeData.experience) && (
              <Section title="Experience">
                <div className="space-y-[8px]">
                  {resumeData.experience.map((job, i) => (
                    <div key={job.id || i}>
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

                      {job.description?.length > 0 && (
                        <ul className="list-disc ml-[16px] text-[11.5px] space-y-[1px]">
                          {job.description.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      )}

                      {job.achievements?.length > 0 && (
                        <ul className="list-disc ml-[16px] text-[11.5px] space-y-[1px]">
                          {job.achievements.map((a, i) => (
                            <li key={i}>{a}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {hasContent(resumeData.projects) && (
              <Section title="Projects">
                <div className="space-y-[8px]">
                  {resumeData.projects.map((p, i) => (
                    <div key={p.id || i}>
                      <EntryRow
                        left={
                          <div className="text-[13px] font-semibold">
                            {p.name}{" "}
                            {p.role && (
                              <span className="font-normal">— {p.role}</span>
                            )}
                          </div>
                        }
                        right={<span className="text-[11px]">{p.date}</span>}
                      />

                      {p.description && (
                        <p className="text-[11.5px]">{p.description}</p>
                      )}

                      {/* Project links */}
                      {(p.url || p.github) && (
                        <div className="flex items-center gap-3 text-[11px]">
                          {p.url && (
                            <a href={sanitizeUrl(p.url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-700 hover:underline">
                              <Globe size={10} /> {p.url.replace(/^https?:\/\//, "")}
                            </a>
                          )}
                          {p.github && (
                            <a href={sanitizeUrl(p.github)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gray-700 hover:underline">
                              <Github size={10} /> {p.github.replace(/^https?:\/\//, "")}
                            </a>
                          )}
                        </div>
                      )}

                      {p.technologies?.length > 0 && (
                        <p className="text-[11.5px]">
                          <span className="font-semibold">Tech:</span>{" "}
                          {p.technologies.join(", ")}
                        </p>
                      )}

                      {p.highlights?.length > 0 && (
                        <ul className="list-disc ml-[16px] text-[11.5px] space-y-[1px]">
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

            {hasContent(resumeData.publications) && (
              <Section title="Publications">
                <div className="space-y-[4px] text-[11.5px]">
                  {resumeData.publications.map((pub, i) => (
                    <p key={i}>
                      {pub.authors?.join(", ")}. <i>{pub.title}</i>. {pub.venue}
                      . {pub.date}.
                    </p>
                  ))}
                </div>
              </Section>
            )}

            {hasContent(resumeData.volunteer) && (
              <Section title="Volunteer">
                <div className="space-y-[6px]">
                  {resumeData.volunteer.map((v, i) => (
                    <div key={i}>
                      <EntryRow
                        left={
                          <div className="text-[12px] font-semibold">
                            {v.role}{" "}
                            {v.organization && (
                              <span className="font-normal">
                                — {v.organization}
                              </span>
                            )}
                          </div>
                        }
                        right={<DateRange range={v.date_range} />}
                      />
                      {v.description && (
                        <p className="text-[11.5px]">{v.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div>
            {hasContent(resumeData.education) && (
              <Section title="Education">
                <div className="space-y-[6px]">
                  {resumeData.education.map((edu, i) => (
                    <div key={i}>
                      <EntryRow
                        left={
                          <>
                            <div className="text-[12px] font-semibold">
                              {edu.degree}
                              {edu.field_of_study &&
                                ` in ${edu.field_of_study}`}
                            </div>
                            <div className="text-[11px] text-black/80">
                              {edu.institution} {edu.city && `, ${edu.city}`}
                            </div>
                          </>
                        }
                        right={<DateRange range={edu.date_range} />}
                      />
                      {edu.gpa && (
                        <div className="text-[11px]">GPA: {edu.gpa}</div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {hasContent(resumeData.skills) && (
              <Section title="Skills">
                <div className="text-[11.5px] space-y-[2px]">
                  {Object.entries(groupedSkills).map(([cat, skills]) => (
                    <div key={cat}>
                      <span className="font-semibold">{cat}:</span>{" "}
                      {skills
                        .map((s) =>
                          s.proficiency
                            ? `${s.name} (${s.proficiency})`
                            : s.name,
                        )
                        .join(", ")}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {hasContent(resumeData.tools) && (
              <Section title="Tools">
                <div className="text-[11.5px] space-y-[2px]">
                  {Object.entries(groupedTools).map(([cat, tools]) => (
                    <div key={cat}>
                      <span className="font-semibold">{cat}:</span>{" "}
                      {tools.map((t) => t.name).join(", ")}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {hasContent(resumeData.certifications) && (
              <Section title="Certifications">
                <div className="space-y-[4px] text-[11.5px]">
                  {resumeData.certifications.map((c, i) => (
                    <div key={i}>
                      <div className="font-semibold">{c.name}</div>
                      <div className="text-black/80">{c.issuer}</div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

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

            {hasContent(resumeData.awards) && (
              <Section title="Awards">
                <ul className="list-disc ml-[16px] text-[11.5px] space-y-[1px]">
                  {resumeData.awards.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </Section>
            )}

            {hasContent(resumeData.achievements) && (
              <Section title="Achievements">
                <ul className="list-disc ml-[16px] text-[11.5px] space-y-[1px]">
                  {resumeData.achievements.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </Section>
            )}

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
        </div>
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
          * {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          p,
          li {
            orphans: 3;
            widows: 3;
          }
        }
      `}</style>
    </div>
  );
}
