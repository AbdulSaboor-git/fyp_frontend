/**
 * Pakistan / South Asia Professional CV
 *
 * Design rationale (Pakistani & South Asian market norms):
 * - Called a "CV" (Curriculum Vitae), typically 2–3 pages accepted
 * - Header: CENTERED name, title, then contact row — formal/traditional
 * - Ruled section dividers — double-line or thick rule
 * - Section order: Objective → Experience → Education → Skills → Personal Info
 * - "Career Objective" or "Career Summary" (not just "Summary")
 * - Personal Information section is NORMAL: DOB, CNIC (optional), nationality,
 *   marital status, religion (optional) — widely expected by Pakistani employers
 * - References section included by default (not just "available on request")
 * - Education often placed high for fresh graduates
 * - Formal serif font, slightly more formal language
 * - Skills listed as plain bullet/comma list
 * - Pakistan typically uses Urdu/English hybrid environments — but CVs are in English
 * - ATS: single column, no graphics, plain text sections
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
  DateRange,
} from "./ResumeTemplateShared";

const PK_SECTION_ORDER = [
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
  "languages",
  "publications",
  "hobbies",
];

// Pakistan-specific: render personal info block if any extra fields present
function PersonalInfoBlock({ contact }) {
  if (!contact) return null;
  const fields = [];
  if (contact.dob) fields.push(["Date of Birth", contact.dob]);
  if (contact.nationality) fields.push(["Nationality", contact.nationality]);
  if (contact.cnic) fields.push(["CNIC", contact.cnic]);
  if (contact.marital_status)
    fields.push(["Marital Status", contact.marital_status]);
  if (contact.religion) fields.push(["Religion", contact.religion]);
  if (fields.length === 0) return null;
  return (
    <section style={{ marginBottom: "11px" }}>
      <h2
        style={{
          fontSize: "10.5pt",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          borderBottom: "2px solid #1a1a1a",
          paddingBottom: "2px",
          marginBottom: "5px",
          marginTop: 0,
          breakAfter: "avoid",
          pageBreakAfter: "avoid",
        }}
      >
        Personal Information
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2px 20px",
          fontSize: "10.5pt",
        }}
      >
        {fields.map(([label, val]) => (
          <div key={label}>
            <strong>{label}:</strong> {val}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ResumeTemplate_Pakistan({ resumeData, sectionOrder }) {
  if (!resumeData) return null;
  const contact = resumeData.contact || {};
  const order = sectionOrder ?? PK_SECTION_ORDER;

  const titleStyle = {
    fontSize: "10.5pt",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.07em",
    borderBottom: "2px solid #1a1a1a",
    paddingBottom: "2px",
    marginBottom: "5px",
    marginTop: 0,
    color: "#1a1a1a",
    breakAfter: "avoid",
    pageBreakAfter: "avoid",
  };
  const sectionStyle = { marginBottom: "11px" };

  return (
    <div className="pk-cv-root">
      {/* ── CENTERED HEADER ──────────────────────────────────── */}
      {hasContent(contact) && (
        <header className="pk-header">
          {contact.name && <h1 className="pk-name">{contact.name}</h1>}
          {contact.title && <div className="pk-title">{contact.title}</div>}
          <div className="pk-contact-bar">
            <ContactInline
              contact={contact}
              linkStyle={{ color: "#1a1a1a", textDecoration: "none" }}
              separatorStyle={{ color: "#888", margin: "0 5px" }}
              style={{ justifyContent: "center" }}
            />
          </div>
        </header>
      )}

      {/* ── CAREER OBJECTIVE / SUMMARY ───────────────────────── */}
      <SummarySection
        summary={resumeData.summary}
        title="Career Objective"
        sectionStyle={sectionStyle}
        titleStyle={titleStyle}
        textStyle={{ fontSize: "10.5pt", lineHeight: "1.5" }}
      />

      {/* ── MAIN SECTIONS ────────────────────────────────────── */}
      {order.map((key) => {
        if (key === "summary") return null;
        switch (key) {
          case "experience":
            return (
              <ExperienceSection
                key={key}
                experience={resumeData.experience}
                title="Work Experience"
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
                title="Academic Qualifications"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
                itemGap="7px"
                showCoursework
              />
            );
          case "skills":
            return (
              <SkillsSection
                key={key}
                skills={resumeData.skills}
                title="Skills"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          case "tools":
            return (
              <ToolsSection
                key={key}
                tools={resumeData.tools}
                title="Computer Skills & Tools"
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
                title="Projects"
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
                title="Certifications & Training"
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
                title="Achievements"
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
                title="Awards & Distinctions"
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
                title="Volunteer & Community Service"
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
                title="Hobbies & Interests"
                sectionStyle={sectionStyle}
                titleStyle={titleStyle}
                textSize="10.5pt"
              />
            );
          default:
            return null;
        }
      })}

      {/* Pakistan-specific personal info block */}
      <PersonalInfoBlock contact={contact} />

      {/* References line — Pakistani CVs typically include this */}
      {/* <p className="pk-references">
        References will be furnished upon request.
      </p> */}

      <style>{`
        .pk-cv-root {
          font-family: "Times New Roman", Georgia, "Noto Serif", serif;
          background: #fff;
          color: #1a1a1a;
          width: 8.5in;
          font-size: 10.5pt;
          line-height: 1.45;
        }
        .pk-header {
          text-align: center;
          margin-bottom: 12px;
          border-bottom: 2.5px double #1a1a1a;
          padding-bottom: 8px;
        }
        .pk-name {
          font-size: 22pt;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          line-height: 1.1;
          margin: 0 0 3px 0;
        }
        .pk-title {
          font-size: 11.5pt;
          font-weight: 600;
          color: #333;
          margin-bottom: 5px;
        }
        .pk-contact-bar {
          font-size: 10pt;
          color: #333;
          margin-top: 4px;
        }
        .pk-references {
          font-size: 10pt;
          color: #666;
          text-align: center;
          margin-top: 14px;
          font-style: italic;
          border-top: 1px solid #ccc;
          padding-top: 8px;
        }
        /* Line-level page breaks */
        .entry-header {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        @media print {
          .pk-cv-root { background: #fff !important; }
          @page { size: letter; margin: 0.5in; }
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
