/**
 * USA ATS Standard Resume
 *
 * Design rationale (US market norms):
 * - Single column, no photo, no personal data beyond location/contact
 * - Reverse-chronological, achievement-forward bullets (STAR/XYZ method)
 * - Skills section surfaces EARLY for ATS keyword matching
 * - Section labels are plain words (no "CV", no "Profile" → "Summary")
 * - Dates right-aligned, MM/YYYY or Year range
 * - Sans-serif font (Calibri/Arial) — ATS parses reliably
 * - 10.5–11pt body, max 1–2 pages, 0.5in margins
 * - NO: photo, DOB, nationality, marital status, references
 * - ATS: plain unicode bullets, no columns in body, no text boxes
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

// US recruiters want: skills visible fast → experience → edu last
const USA_SECTION_ORDER = [
  "summary",
  "skills",
  "tools",
  "experience",
  "projects",
  "education",
  "certifications",
  "achievements",
  "awards",
  "volunteer",
  "languages",
  "publications",
  "hobbies",
];

export default function ResumeTemplate_USA({ resumeData, sectionOrder }) {
  if (!resumeData) return null;
  const contact = resumeData.contact || {};
  const order = sectionOrder ?? USA_SECTION_ORDER;

  return (
    <div className="usa-resume-root">
      {/* ── HEADER ───────────────────────────────────────────── */}
      {hasContent(contact) && (
        <header className="usa-header">
          {contact.name && <h1 className="usa-name">{contact.name}</h1>}
          {contact.title && <div className="usa-title">{contact.title}</div>}
          <div className="usa-contact-bar">
            <ContactInline
              contact={contact}
              linkStyle={{ color: "#111", textDecoration: "none" }}
              separatorStyle={{ color: "#888", margin: "0 6px" }}
            />
          </div>
        </header>
      )}

      {/* ── SUMMARY ──────────────────────────────────────────── */}
      <SummarySection
        summary={resumeData.summary}
        title="Summary"
        sectionStyle={{ marginBottom: "9px" }}
        titleStyle={{
          fontSize: "10pt",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          borderBottom: "1.5px solid #111",
          paddingBottom: "2px",
          marginBottom: "4px",
          color: "#111",
        }}
        textStyle={{ fontSize: "10.5pt", lineHeight: "1.45" }}
      />

      {/* ── REMAINING SECTIONS ───────────────────────────────── */}
      {order.map((key) => {
        if (key === "summary") return null;
        const titleStyle = {
          fontSize: "10pt",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          borderBottom: "1.5px solid #111",
          paddingBottom: "2px",
          marginBottom: "4px",
          color: "#111",
          breakAfter: "avoid",
          pageBreakAfter: "avoid",
        };
        const sectionStyle = { marginBottom: "9px" };
        switch (key) {
          case "skills":
            return (
              <SkillsSection
                key={key}
                skills={resumeData.skills}
                title="Core Competencies"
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
                title="Tools & Technologies"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "experience":
            return (
              <ExperienceSection
                key={key}
                experience={resumeData.experience}
                title="Professional Experience"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                itemGap="7px"
                textSize="10.5pt"
              />
            );
          case "projects":
            return (
              <ProjectsSection
                key={key}
                projects={resumeData.projects}
                title="Projects"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "education":
            return (
              <EducationSection
                key={key}
                education={resumeData.education}
                title="Education"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
                itemGap="5px"
              />
            );
          case "certifications":
            return (
              <CertificationsSection
                key={key}
                certifications={resumeData.certifications}
                title="Certifications"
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
                title="Key Accomplishments"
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
                title="Awards & Recognition"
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
                title="Volunteer Experience"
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
          case "hobbies":
            return (
              <HobbiesSection
                key={key}
                hobbies={resumeData.hobbies}
                title="Interests"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          default:
            return null;
        }
      })}

      <style>{`
        .usa-resume-root {
          font-family: Calibri, Arial, "Helvetica Neue", Helvetica, sans-serif;
          background: #fff;
          color: #111;
          width: 8.5in;
          font-size: 10.5pt;
          line-height: 1.4;
        }
        .usa-header {
          text-align: center;
          margin-bottom: 10px;
          padding-bottom: 6px;
        }
        .usa-name {
          font-size: 22pt;
          font-weight: 700;
          letter-spacing: 0.01em;
          line-height: 1.1;
          margin: 0 0 2px 0;
          text-transform: uppercase;
        }
        .usa-title {
          font-size: 11pt;
          font-weight: 600;
          color: #333;
          margin-bottom: 5px;
        }
        .usa-contact-bar {
          font-size: 10pt;
          justify-content: center;
          display: flex;
          flex-wrap: wrap;
          gap: 0 4px;
          border-top: 1.5px solid #111;
          border-bottom: 1.5px solid #111;
          padding: 3px 0;
          margin-top: 4px;
        }
        /* Page break: only at entry level, never inside an entry */
        .entry-header {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        @media print {
          .usa-resume-root { background: #fff !important; }
          @page { size: letter; margin: 0.5in; }
          a { color: #111 !important; text-decoration: none !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          p, li { orphans: 3; widows: 3; }
          /* Allow sections to break naturally; prevent breaks inside individual entries */
          section { break-inside: auto !important; page-break-inside: auto !important; }
          .entry-header { break-inside: avoid !important; page-break-inside: avoid !important; }
          li { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
}
