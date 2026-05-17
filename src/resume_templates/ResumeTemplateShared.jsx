import React from "react";

export const DEFAULT_SECTION_ORDER = [
  "summary",
  "experience",
  "education",
  "skills",
  "tools",
  "projects",
  "certifications",
  "languages",
  "awards",
  "achievements",
  "volunteer",
  "hobbies",
  "publications",
];

export const hasContent = (section) => {
  if (section === null || section === undefined) return false;
  if (Array.isArray(section)) return section.length > 0;
  if (typeof section === "string") return section.trim().length > 0;
  if (typeof section === "object") {
    return Object.values(section).some((value) =>
      Array.isArray(value) ? value.length > 0 : Boolean(value),
    );
  }
  return false;
};

export const safeUrl = (url) => {
  if (!url || typeof url !== "string") return "#";
  const trimmed = url.trim();
  if (!trimmed) return "#";
  try {
    const full = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    const parsed = new URL(full);
    if (!["http:", "https:"].includes(parsed.protocol)) return "#";
    return full;
  } catch {
    return "#";
  }
};

export const displayUrl = (url) =>
  (url || "").replace(/^https?:\/\//, "").replace(/\/$/, "");

export const groupByCategory = (items = [], fallback = "General") => {
  return (items || []).reduce((acc, item) => {
    const key = item?.category || fallback;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
};

export const DateRange = ({ range, style }) => {
  if (!range) return null;
  const { start, end, is_current } = range;
  if (!start && !end) return null;
  const endLabel = is_current ? "Present" : end || "";
  const label = start && endLabel ? `${start} – ${endLabel}` : start || endLabel;
  return <span style={style}>{label}</span>;
};

export const Section = ({
  title,
  children,
  style,
  titleStyle,
  className,
  bodyStyle,
}) => (
  <section className={className} style={{ marginBottom: "10px", ...style }}>
    <h2
      style={{
        fontSize: "11pt",
        fontWeight: "bold",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        borderBottom: "1.5px solid #000",
        paddingBottom: "1px",
        marginBottom: "5px",
        marginTop: 0,
        breakAfter: "avoid",
        pageBreakAfter: "avoid",
        ...titleStyle,
      }}
    >
      {title}
    </h2>
    <div style={bodyStyle}>{children}</div>
  </section>
);

export const EntryHeader = ({ left, right, style, leftStyle, rightStyle }) => (
  <div
    className="entry-header"
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "12px",
      ...style,
    }}
  >
    <div style={{ flex: 1, minWidth: 0, ...leftStyle }}>{left}</div>
    <div
      style={{
        whiteSpace: "nowrap",
        fontSize: "10pt",
        fontWeight: "600",
        textAlign: "right",
        flexShrink: 0,
        ...rightStyle,
      }}
    >
      {right}
    </div>
  </div>
);

export const BulletList = ({ items, style, itemStyle, className }) => {
  if (!items || items.length === 0) return null;
  return (
    <ul
      className={className}
      style={{
        margin: "2px 0 0 0",
        paddingLeft: "18px",
        fontSize: "10.5pt",
        lineHeight: "1.4",
        listStyleType: "disc",
        listStylePosition: "outside",
        boxSizing: "border-box",
        ...style,
      }}
    >
      {items.map((item, i) => (
        <li
          key={i}
          style={{
            marginBottom: "1px",
            display: "list-item",
            breakInside: "avoid",
            pageBreakInside: "avoid",
            ...itemStyle,
          }}
        >
          {item}
        </li>
      ))}
    </ul>
  );
};

export const ContactInline = ({ contact, style, linkStyle, separatorStyle }) => {
  const parts = [];
  if (!hasContent(contact)) return null;

  if (contact.email) {
    parts.push(
      <a key="email" href={`mailto:${contact.email}`} style={linkStyle}>
        {contact.email}
      </a>,
    );
  }

  (contact.phones || []).forEach((phone, idx) => {
    parts.push(
      <a
        key={`phone-${idx}`}
        href={`tel:${String(phone).replace(/\D/g, "")}`}
        style={linkStyle}
      >
        {phone}
      </a>,
    );
  });

  if (contact.location) {
    parts.push(<span key="location">{contact.location}</span>);
  }

  (contact.profiles || []).forEach((profile, idx) => {
    if (!profile?.url) return;
    parts.push(
      <a key={`profile-${idx}`} href={safeUrl(profile.url)} style={linkStyle} target="_blank" rel="noopener noreferrer">
        {profile.platform ? `${profile.platform}: ` : ""}
        {displayUrl(profile.url)}
      </a>,
    );
  });

  return (
    <div
      style={{
        fontSize: "10pt",
        display: "flex",
        flexWrap: "wrap",
        gap: "0 16px",
        lineHeight: "1.5",
        ...style,
      }}
    >
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <span style={separatorStyle}>•</span>}
          {part}
        </React.Fragment>
      ))}
    </div>
  );
};

const joinSkills = (skills = []) =>
  skills
    .map((s) => (s.proficiency ? `${s.name} (${s.proficiency})` : s.name))
    .join(", ");

export const SummarySection = ({ summary, title = "Professional Summary", textStyle, sectionStyle, titleStyle }) =>
  hasContent(summary) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <p
        style={{
          fontSize: "10.5pt",
          lineHeight: "1.45",
          margin: 0,
          whiteSpace: "pre-line",
          ...textStyle,
        }}
      >
        {summary}
      </p>
    </Section>
  ) : null;

export const ExperienceSection = ({
  experience,
  title = "Professional Experience",
  sectionStyle,
  titleStyle,
  itemGap = "8px",
  textSize = "10.5pt",
  showAchievements = true,
}) =>
  hasContent(experience) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: itemGap }}>
        {experience.map((job, i) => (
          <div key={job.id || i}>
            <EntryHeader
              left={
                <div>
                  <div style={{ fontSize: "11pt", fontWeight: "bold" }}>
                    {job.title}
                    {job.company && (
                      <span style={{ fontWeight: "normal" }}> — {job.company}</span>
                    )}
                  </div>
                  {job.location && (
                    <div style={{ fontSize: "10pt", color: "#444" }}>{job.location}</div>
                  )}
                </div>
              }
              right={<DateRange range={job.date_range} />}
            />
            {job.description?.length > 0 && (
              <BulletList items={job.description} style={{ fontSize: textSize }} />
            )}
            {showAchievements && job.achievements?.length > 0 && (
              <BulletList items={job.achievements} style={{ fontSize: textSize }} />
            )}
          </div>
        ))}
      </div>
    </Section>
  ) : null;

export const EducationSection = ({
  education,
  title = "Education",
  sectionStyle,
  titleStyle,
  itemGap = "6px",
  textSize = "10.5pt",
  showCoursework = true,
}) =>
  hasContent(education) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: itemGap }}>
        {education.map((edu, i) => (
          <div key={edu.id || i}>
            <EntryHeader
              left={
                <div>
                  <div style={{ fontSize: "11pt", fontWeight: "bold" }}>
                    {edu.degree}
                    {edu.field_of_study && ` in ${edu.field_of_study}`}
                  </div>
                  <div style={{ fontSize: "10pt", color: "#444" }}>
                    {edu.institution}
                    {edu.city && `, ${edu.city}`}
                  </div>
                </div>
              }
              right={<DateRange range={edu.date_range} />}
            />
            {edu.gpa && <div style={{ fontSize: textSize }}>GPA: {edu.gpa}</div>}
            {showCoursework && edu.coursework?.length > 0 && (
              <div style={{ fontSize: textSize }}>
                <strong>Relevant Coursework:</strong> {edu.coursework.join(", ")}
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  ) : null;

export const SkillsSection = ({
  skills,
  title = "Skills",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
  compact = false,
}) => {
  if (!hasContent(skills)) return null;
  const grouped = groupByCategory(skills, "General");
  const singleGroup = Object.keys(grouped).length === 1;
  const onlyGroup = Object.values(grouped)[0] || [];
  return (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      {singleGroup ? (
        <div style={{ fontSize: textSize }}>{joinSkills(onlyGroup)}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: compact ? "1px" : "2px" }}>
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} style={{ fontSize: textSize }}>
              <strong>{cat}:</strong> {joinSkills(items)}
            </div>
          ))}
        </div>
      )}
    </Section>
  );
};

export const ToolsSection = ({
  tools,
  title = "Tools & Technologies",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) => {
  if (!hasContent(tools)) return null;
  const grouped = groupByCategory(tools, "General");
  return (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {Object.entries(grouped).map(([cat, items]) => (
          <div key={cat} style={{ fontSize: textSize }}>
            <strong>{cat}:</strong> {items.map((item) => item.name).join(", ")}
          </div>
        ))}
      </div>
    </Section>
  );
};

export const ProjectsSection = ({
  projects,
  title = "Projects",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(projects) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {projects.map((project, i) => (
          <div key={project.id || i}>
            <EntryHeader
              left={
                <div style={{ fontSize: "11pt", fontWeight: "bold" }}>
                  {project.name}
                  {project.role && (
                    <span style={{ fontWeight: "normal" }}> — {project.role}</span>
                  )}
                </div>
              }
              right={project.date ? <span style={{ fontSize: "10pt" }}>{project.date}</span> : null}
            />
            {(project.url || project.github) && (
              <div style={{ fontSize: "10pt", display: "flex", gap: "16px", margin: "1px 0", flexWrap: "wrap" }}>
                {project.url && (
                  <span>
                    Live: <a href={safeUrl(project.url)} target="_blank" rel="noopener noreferrer" style={{ color: "#000" }}>{displayUrl(project.url)}</a>
                  </span>
                )}
                {project.github && (
                  <span>
                    GitHub: <a href={safeUrl(project.github)} target="_blank" rel="noopener noreferrer" style={{ color: "#000" }}>{displayUrl(project.github)}</a>
                  </span>
                )}
              </div>
            )}
            {project.description && <p style={{ fontSize: textSize, margin: "2px 0", lineHeight: 1.4 }}>{project.description}</p>}
            {project.technologies?.length > 0 && (
              <div style={{ fontSize: textSize }}><strong>Technologies:</strong> {project.technologies.join(", ")}</div>
            )}
            {project.highlights?.length > 0 && <BulletList items={project.highlights} style={{ fontSize: textSize }} />}
          </div>
        ))}
      </div>
    </Section>
  ) : null;

export const CertificationsSection = ({
  certifications,
  title = "Certifications",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(certifications) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        {certifications.map((cert, i) => (
          <div key={cert.id || i} style={{ fontSize: textSize }}>
            <strong>{cert.name}</strong>
            {cert.issuer && ` — ${cert.issuer}`}
            {cert.date && ` (${cert.date}`}
            {cert.expiry_date && ` – ${cert.expiry_date}`}
            {cert.date && `)`}
            {cert.credential_id && <span style={{ color: "#444" }}> · ID: {cert.credential_id}</span>}
            {cert.url && (
              <span>
                {" "}· <a href={safeUrl(cert.url)} target="_blank" rel="noopener noreferrer" style={{ color: "#000" }}>Verify</a>
              </span>
            )}
          </div>
        ))}
      </div>
    </Section>
  ) : null;

export const PublicationsSection = ({
  publications,
  title = "Publications",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(publications) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        {publications.map((pub, i) => (
          <p key={pub.id || i} style={{ fontSize: textSize, margin: 0 }}>
            {pub.authors?.length > 0 && `${pub.authors.join(", ")}. `}
            <em>{pub.title}</em>
            {pub.venue && `. ${pub.venue}`}
            {pub.date && `. ${pub.date}`}
            {pub.doi && `. DOI: ${pub.doi}`}
            {pub.url && (
              <span>
                {" "}. <a href={safeUrl(pub.url)} target="_blank" rel="noopener noreferrer" style={{ color: "#000" }}>[Link]</a>
              </span>
            )}
          </p>
        ))}
      </div>
    </Section>
  ) : null;

export const VolunteerSection = ({
  volunteer,
  title = "Volunteer Experience",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(volunteer) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {volunteer.map((entry, i) => (
          <div key={entry.id || i}>
            <EntryHeader
              left={
                <div style={{ fontSize: "11pt", fontWeight: "bold" }}>
                  {entry.role}
                  {entry.organization && (
                    <span style={{ fontWeight: "normal" }}> — {entry.organization}</span>
                  )}
                </div>
              }
              right={<DateRange range={entry.date_range} />}
            />
            {entry.description && <p style={{ fontSize: textSize, margin: "2px 0" }}>{entry.description}</p>}
            {entry.achievements?.length > 0 && <BulletList items={entry.achievements} style={{ fontSize: textSize }} />}
          </div>
        ))}
      </div>
    </Section>
  ) : null;

export const LanguagesSection = ({
  languages,
  title = "Languages",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(languages) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <p style={{ fontSize: textSize, margin: 0 }}>
        {languages
          .map((lang) => (lang.proficiency ? `${lang.language} (${lang.proficiency})` : lang.language))
          .join(" · ")}
      </p>
    </Section>
  ) : null;

export const AwardsSection = ({
  awards,
  title = "Awards & Honours",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(awards) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <BulletList items={awards} style={{ fontSize: textSize }} />
    </Section>
  ) : null;

export const AchievementsSection = ({
  achievements,
  title = "Key Achievements",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(achievements) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <BulletList items={achievements} style={{ fontSize: textSize }} />
    </Section>
  ) : null;

export const HobbiesSection = ({
  hobbies,
  title = "Interests",
  sectionStyle,
  titleStyle,
  textSize = "10.5pt",
}) =>
  hasContent(hobbies) ? (
    <Section title={title} style={sectionStyle} titleStyle={titleStyle}>
      <p style={{ fontSize: textSize, margin: 0 }}>
        {hobbies
          .map((h) => (h.description ? `${h.name} (${h.description})` : h.name))
          .join(" · ")}
      </p>
    </Section>
  ) : null;
