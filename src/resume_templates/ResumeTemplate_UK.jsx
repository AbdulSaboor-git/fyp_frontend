/**
 * UK Professional CV
 *
 * Design rationale (UK/British market norms):
 * - Called a "CV", not a "Resume" — longer is acceptable (2 pages standard)
 * - "Personal Profile" or "Personal Statement" at top (3–4 lines, first-person optional)
 * - Section order: Profile → Experience → Education → Skills → Others
 * - Education placed AFTER experience (unless graduate)
 * - British English section labels: "Work History" / "Employment History", "Key Skills"
 * - Dates use MMM YYYY (e.g. "Jan 2022 – Present") — UK convention
 * - A4 page size (not US Letter) — key differentiator
 * - Serif font (Georgia/Times) preferred for formal roles
 * - NO: photo, DOB, nationality, marital status (illegal to discriminate)
 * - Address format: city/county only (e.g. "London, UK")
 * - References line: "References available on request" at bottom
 * - ATS: plain text, avoid columns, clear section headings
 */
import React from "react";
import {
  ContactInline,
  SummarySection,
  ExperienceSection,
  EducationSection,
  SkillsSection,
  ToolsSection,
  ProjectsSection,
  CertificationsSection,
  LanguagesSection,
  AwardsSection,
  AchievementsSection,
  VolunteerSection,
  HobbiesSection,
  PublicationsSection,
  hasContent,
} from "./ResumeTemplateShared";

// UK: profile → employment → education → skills → other
const UK_SECTION_ORDER = [
  "summary",
  "experience",
  "education",
  "skills",
  "tools",
  "projects",
  "certifications",
  "achievements",
  "awards",
  "volunteer",
  "publications",
  "languages",
  "hobbies",
];

export default function ResumeTemplate_UK({ resumeData, sectionOrder }) {
  if (!resumeData) return null;
  const contact = resumeData.contact || {};
  const order = sectionOrder ?? UK_SECTION_ORDER;

  const titleStyle = {
    fontSize: "10.5pt",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.07em",
    borderBottom: "2px solid #1a1a1a",
    paddingBottom: "2px",
    marginBottom: "5px",
    color: "#1a1a1a",
    breakAfter: "avoid",
    pageBreakAfter: "avoid",
  };
  const sectionStyle = { marginBottom: "11px" };

  return (
    <div className="uk-cv-root">
      {/* ── HEADER ───────────────────────────────────────────── */}
      {hasContent(contact) && (
        <header className="uk-header">
          <div className="uk-header-left">
            {contact.name && <h1 className="uk-name">{contact.name}</h1>}
            {contact.title && (
              <div className="uk-job-title">{contact.title}</div>
            )}
          </div>
          <div className="uk-header-right">
            <ContactInline
              contact={contact}
              linkStyle={{ color: "#1a1a1a", textDecoration: "none" }}
              separatorStyle={{ display: "none" }}
              style={{
                flexDirection: "column",
                gap: "3px",
                alignItems: "flex-end",
                fontSize: "9.5pt",
              }}
            />
          </div>
        </header>
      )}
      <div className="uk-header-rule" />

      {/* ── SECTIONS ─────────────────────────────────────────── */}
      {order.map((key) => {
        if (key === "summary") {
          return (
            <SummarySection
              key={key}
              summary={resumeData.summary}
              title="Personal Profile"
              sectionStyle={sectionStyle}
              titleStyle={titleStyle}
              textStyle={{ fontSize: "10.5pt", lineHeight: "1.5" }}
            />
          );
        }
        switch (key) {
          case "experience":
            return (
              <ExperienceSection
                key={key}
                experience={resumeData.experience}
                title="Employment History"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                itemGap="9px"
                textSize="10.5pt"
              />
            );
          case "education":
            return (
              <EducationSection
                key={key}
                education={resumeData.education}
                title="Education & Qualifications"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
                itemGap="6px"
              />
            );
          case "skills":
            return (
              <SkillsSection
                key={key}
                skills={resumeData.skills}
                title="Key Skills"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
                compact
              />
            );
          case "tools":
            return (
              <ToolsSection
                key={key}
                tools={resumeData.tools}
                title="Tools & Software"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "projects":
            return (
              <ProjectsSection
                key={key}
                projects={resumeData.projects}
                title="Notable Projects"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "certifications":
            return (
              <CertificationsSection
                key={key}
                certifications={resumeData.certifications}
                title="Professional Development"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "achievements":
            return (
              <AchievementsSection
                key={key}
                achievements={resumeData.achievements}
                title="Key Achievements"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "awards":
            return (
              <AwardsSection
                key={key}
                awards={resumeData.awards}
                title="Awards & Honours"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "volunteer":
            return (
              <VolunteerSection
                key={key}
                volunteer={resumeData.volunteer}
                title="Voluntary Work"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "publications":
            return (
              <PublicationsSection
                key={key}
                publications={resumeData.publications}
                title="Publications"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "languages":
            return (
              <LanguagesSection
                key={key}
                languages={resumeData.languages}
                title="Languages"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "hobbies":
            return (
              <HobbiesSection
                key={key}
                hobbies={resumeData.hobbies}
                title="Interests & Activities"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          default:
            return null;
        }
      })}

      {/* UK convention: references note at bottom */}
      {/* <p className="uk-references-line">References available upon request</p> */}

      <style>{`
        .uk-cv-root {
          font-family: Georgia, "Times New Roman", "Noto Serif", serif;
          background: #fff;
          color: #1a1a1a;
          width: 8.5in;
          font-size: 10.5pt;
          line-height: 1.45;
        }
        .uk-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 6px;
          gap: 12px;
        }
        .uk-header-left { flex: 1; }
        .uk-header-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          flex-shrink: 0;
        }
        .uk-name {
          font-size: 24pt;
          font-weight: 700;
          letter-spacing: 0.01em;
          line-height: 1.1;
          margin: 0 0 3px 0;
          color: #0d0d0d;
        }
        .uk-job-title {
          font-size: 12pt;
          font-weight: 400;
          font-style: italic;
          color: #444;
          margin-bottom: 2px;
        }
        .uk-header-rule {
          border: none;
          border-top: 2px solid #1a1a1a;
          margin-bottom: 10px;
          margin-top: 6px;
        }
        .uk-references-line {
          font-size: 9.5pt;
          color: #666;
          text-align: center;
          margin-top: 14px;
          font-style: italic;
        }
        /* Line-level page breaks: break between entries, not inside them */
        .entry-header {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        @media print {
          .uk-cv-root { background: #fff !important; }
          @page { size: A4; margin: 1.5cm 1.8cm; }
          a { color: #1a1a1a !important; text-decoration: none !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          p, li { orphans: 3; widows: 3; }
          section { break-inside: auto !important; page-break-inside: auto !important; }
          .entry-header { break-inside: avoid !important; page-break-inside: avoid !important; }
          li { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
}
