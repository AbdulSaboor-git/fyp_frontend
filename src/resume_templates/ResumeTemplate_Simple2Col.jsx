/**
 * Simple 2-Column Resume
 *
 * Design rationale:
 * - Clean, minimal two-column layout — no color, pure grayscale
 * - LEFT SIDEBAR (narrower): contact, skills, tools, languages, certifications
 * - RIGHT MAIN (wider): summary, experience, education, projects
 * - Header spans full width — name + title prominently
 * - Thin vertical divider between columns
 * - Sans-serif font — clean and modern but neutral
 * - Compact spacing — maximizes content density
 * - ATS-friendly: simple structure, no embedded images/icons
 * - Works for any country/market — generic professional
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
  Section,
} from "./ResumeTemplateShared";

export default function ResumeTemplate_Simple2Col({ resumeData, sectionOrder }) {
  if (!resumeData) return null;
  const contact = resumeData.contact || {};

  // Shared title style for both columns — minimal, thin rule
  const titleStyle = {
    fontSize: "9.5pt",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    borderBottom: "1px solid #aaa",
    paddingBottom: "2px",
    marginBottom: "5px",
    color: "#333",
    breakAfter: "avoid",
    pageBreakAfter: "avoid",
  };
  const sectionStyle = { marginBottom: "10px" };

  // Sidebar title style — slightly smaller
  const sidebarTitleStyle = {
    ...titleStyle,
    fontSize: "9pt",
    color: "#444",
    borderBottomColor: "#bbb",
  };

  return (
    <div className="s2col-root">
      {/* ── FULL-WIDTH HEADER ────────────────────────────────── */}
      {hasContent(contact) && (
        <header className="s2col-header">
          <div>
            {contact.name && <h1 className="s2col-name">{contact.name}</h1>}
            {contact.title && <div className="s2col-jobtitle">{contact.title}</div>}
          </div>
          <div className="s2col-contact-block">
            <ContactInline
              contact={contact}
              linkStyle={{ color: "#222", textDecoration: "none" }}
              separatorStyle={{ display: "none" }}
              style={{
                flexDirection: "column",
                alignItems: "flex-end",
                gap: "2px",
                fontSize: "9.5pt",
                lineHeight: "1.5",
              }}
            />
          </div>
        </header>
      )}
      <div className="s2col-rule-top" />

      {/* ── TWO COLUMN BODY ──────────────────────────────────── */}
      <div className="s2col-body">
        {/* LEFT SIDEBAR */}
        <aside className="s2col-sidebar">
          <SkillsSection
            skills={resumeData.skills}
            title="Skills"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
            compact
          />
          <ToolsSection
            tools={resumeData.tools}
            title="Tools"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <LanguagesSection
            languages={resumeData.languages}
            title="Languages"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <CertificationsSection
            certifications={resumeData.certifications}
            title="Certifications"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <AwardsSection
            awards={resumeData.awards}
            title="Awards"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <HobbiesSection
            hobbies={resumeData.hobbies}
            title="Interests"
            sectionStyle={sectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
        </aside>

        {/* VERTICAL DIVIDER */}
        <div className="s2col-divider" />

        {/* RIGHT MAIN */}
        <main className="s2col-main">
          <SummarySection
            summary={resumeData.summary}
            title="Profile"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textStyle={{ fontSize: "10.5pt", lineHeight: "1.5" }}
          />
          <ExperienceSection
            experience={resumeData.experience}
            title="Work Experience"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            itemGap="8px"
            textSize="10.5pt"
          />
          <ProjectsSection
            projects={resumeData.projects}
            title="Projects"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textSize="10.5pt"
          />
          <EducationSection
            education={resumeData.education}
            title="Education"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textSize="10.5pt"
            itemGap="6px"
          />
          <AchievementsSection
            achievements={resumeData.achievements}
            title="Achievements"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textSize="10.5pt"
          />
          <VolunteerSection
            volunteer={resumeData.volunteer}
            title="Volunteer"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textSize="10.5pt"
          />
          <PublicationsSection
            publications={resumeData.publications}
            title="Publications"
            sectionStyle={sectionStyle}
            titleStyle={titleStyle}
            textSize="10.5pt"
          />
        </main>
      </div>

      <style>{`
        .s2col-root {
          font-family: "Helvetica Neue", Arial, Helvetica, Calibri, sans-serif;
          background: #fff;
          color: #222;
          width: 8.5in;
          font-size: 10.5pt;
          line-height: 1.4;
        }
        .s2col-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 6px;
          gap: 12px;
        }
        .s2col-name {
          font-size: 22pt;
          font-weight: 700;
          margin: 0 0 2px 0;
          letter-spacing: 0.01em;
          line-height: 1.1;
          color: #111;
        }
        .s2col-jobtitle {
          font-size: 11.5pt;
          font-weight: 400;
          color: #555;
        }
        .s2col-contact-block {
          flex-shrink: 0;
          text-align: right;
        }
        .s2col-rule-top {
          border-top: 2px solid #222;
          margin-bottom: 10px;
        }
        .s2col-body {
          display: grid;
          grid-template-columns: 185px 1px 1fr;
          gap: 0 14px;
        }
        .s2col-sidebar {
          /* sidebar handles its own internal layout */
        }
        .s2col-divider {
          background: #d0d0d0;
          width: 1px;
          min-height: 100%;
        }
        .s2col-main {
          min-width: 0;
        }
        /* Line-level page breaks */
        .entry-header {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        @media print {
          .s2col-root { background: #fff !important; }
          @page { size: letter; margin: 0.45in; }
          a { color: #222 !important; text-decoration: none !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          p, li { orphans: 3; widows: 3; }
          section { break-inside: auto !important; page-break-inside: auto !important; }
          .entry-header { break-inside: avoid !important; page-break-inside: avoid !important; }
          li { break-inside: avoid; page-break-inside: avoid; }
          .s2col-divider { background: #d0d0d0 !important; }
        }
      `}</style>
    </div>
  );
}
