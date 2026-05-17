/**
 * Modern Colored 2-Column Resume
 *
 * Design rationale:
 * - Contemporary, visually striking — accent color sidebar with white text
 * - LEFT SIDEBAR: dark navy/charcoal background — contact, photo placeholder,
 *   skills, tools, languages, certifications in white text
 * - RIGHT MAIN: white — clean summary, experience, education, projects
 * - HEADER: full-width colored banner with name + title on dark bg
 * - Accent color: deep navy (#1e3a5f) — professional, works across industries
 * - Sans-serif — Inter/Segoe UI feel
 * - Compact spacing — tight line heights to maximize content per page
 * - ATS: still parseable — sidebar text is real DOM text, not images
 * - Visual hierarchy: color differentiates sections clearly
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

const ACCENT = "#1e3a5f";      // deep navy
const ACCENT_LIGHT = "#2d5488"; // slightly lighter for hover/secondary
const SIDEBAR_TEXT = "#fff";
const SIDEBAR_MUTED = "rgba(255,255,255,0.75)";
const SIDEBAR_RULE = "rgba(255,255,255,0.2)";

export default function ResumeTemplate_Modern2Col({ resumeData, sectionOrder }) {
  if (!resumeData) return null;
  const contact = resumeData.contact || {};

  // Main column title style
  const mainTitleStyle = {
    fontSize: "10pt",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    borderBottom: `2px solid ${ACCENT}`,
    paddingBottom: "2px",
    marginBottom: "5px",
    color: ACCENT,
    breakAfter: "avoid",
    pageBreakAfter: "avoid",
  };
  const mainSectionStyle = { marginBottom: "10px" };

  // Sidebar section title style
  const sidebarTitleStyle = {
    fontSize: "9pt",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    borderBottom: `1px solid ${SIDEBAR_RULE}`,
    paddingBottom: "2px",
    marginBottom: "5px",
    color: SIDEBAR_TEXT,
    breakAfter: "avoid",
    pageBreakAfter: "avoid",
  };
  const sidebarSectionStyle = { marginBottom: "10px" };

  return (
    <div className="m2col-root">
      {/* ── FULL-WIDTH COLOR HEADER BANNER ───────────────────── */}
      {hasContent(contact) && (
        <header className="m2col-banner">
          <div className="m2col-banner-inner">
            {contact.name && <h1 className="m2col-name">{contact.name}</h1>}
            {contact.title && <div className="m2col-job-title">{contact.title}</div>}
          </div>
        </header>
      )}

      {/* ── TWO-COLUMN BODY ──────────────────────────────────── */}
      <div className="m2col-body">
        {/* DARK SIDEBAR */}
        <aside className="m2col-sidebar">
          {/* Contact info in sidebar */}
          {hasContent(contact) && (
            <div className="m2col-sidebar-contact">
              <h2 style={{ ...sidebarTitleStyle, marginTop: 0 }}>Contact</h2>
              <ContactInline
                contact={contact}
                linkStyle={{ color: SIDEBAR_TEXT, textDecoration: "none" }}
                separatorStyle={{ display: "none" }}
                style={{
                  flexDirection: "column",
                  gap: "3px",
                  fontSize: "9.5pt",
                  color: SIDEBAR_MUTED,
                }}
              />
            </div>
          )}

          <SkillsSection
            skills={resumeData.skills}
            title="Skills"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
            compact
          />
          <ToolsSection
            tools={resumeData.tools}
            title="Tools"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <LanguagesSection
            languages={resumeData.languages}
            title="Languages"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <CertificationsSection
            certifications={resumeData.certifications}
            title="Certifications"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <AwardsSection
            awards={resumeData.awards}
            title="Awards"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
          <HobbiesSection
            hobbies={resumeData.hobbies}
            title="Interests"
            sectionStyle={sidebarSectionStyle}
            titleStyle={sidebarTitleStyle}
            textSize="9.5pt"
          />
        </aside>

        {/* WHITE MAIN COLUMN */}
        <main className="m2col-main">
          <SummarySection
            summary={resumeData.summary}
            title="Professional Summary"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textStyle={{ fontSize: "10.5pt", lineHeight: "1.5" }}
          />
          <ExperienceSection
            experience={resumeData.experience}
            title="Experience"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            itemGap="8px"
            textSize="10.5pt"
          />
          <ProjectsSection
            projects={resumeData.projects}
            title="Projects"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textSize="10.5pt"
          />
          <EducationSection
            education={resumeData.education}
            title="Education"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textSize="10.5pt"
            itemGap="6px"
          />
          <AchievementsSection
            achievements={resumeData.achievements}
            title="Achievements"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textSize="10.5pt"
          />
          <VolunteerSection
            volunteer={resumeData.volunteer}
            title="Volunteer"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textSize="10.5pt"
          />
          <PublicationsSection
            publications={resumeData.publications}
            title="Publications"
            sectionStyle={mainSectionStyle}
            titleStyle={mainTitleStyle}
            textSize="10.5pt"
          />
        </main>
      </div>

      <style>{`
        .m2col-root {
          font-family: "Segoe UI", Inter, "Helvetica Neue", Arial, sans-serif;
          background: #fff;
          color: #1a1a1a;
          width: 8.5in;
          font-size: 10.5pt;
          line-height: 1.4;
        }
        .m2col-banner {
          background: ${ACCENT};
          padding: 16px 20px 14px 20px;
          margin-bottom: 0;
        }
        .m2col-banner-inner {
          max-width: 100%;
        }
        .m2col-name {
          font-size: 26pt;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.01em;
          line-height: 1.05;
          margin: 0 0 3px 0;
        }
        .m2col-job-title {
          font-size: 12pt;
          font-weight: 400;
          color: rgba(255,255,255,0.85);
          letter-spacing: 0.01em;
        }
        .m2col-body {
          display: grid;
          grid-template-columns: 190px 1fr;
          gap: 0;
          min-height: 0;
        }
        .m2col-sidebar {
          background: ${ACCENT};
          padding: 14px 14px 20px 14px;
          color: ${SIDEBAR_TEXT};
          /* Sidebar sections inherit white text */
        }
        /* Override shared Section/SkillsSection text colors for sidebar */
        .m2col-sidebar p,
        .m2col-sidebar div,
        .m2col-sidebar span,
        .m2col-sidebar li,
        .m2col-sidebar strong {
          color: ${SIDEBAR_MUTED};
        }
        .m2col-sidebar strong {
          color: rgba(255,255,255,0.9);
        }
        .m2col-sidebar-contact {
          margin-bottom: 10px;
        }
        .m2col-sidebar a {
          color: ${SIDEBAR_TEXT} !important;
          text-decoration: none;
        }
        .m2col-main {
          padding: 14px 16px 14px 16px;
          min-width: 0;
        }
        /* Line-level page breaks */
        .entry-header {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        @media print {
          .m2col-root { background: #fff !important; }
          .m2col-banner { background: ${ACCENT} !important; }
          .m2col-sidebar { background: ${ACCENT} !important; }
          @page { size: letter; margin: 0.35in; }
          a { text-decoration: none !important; }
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
