"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import {
  Section,
  AddButton,
  RemoveButton,
  SectionCard,
} from "./resume-editor-components";
import { InputField, TextareaField } from "@/components/ui/components";
import { ITEM_TEMPLATES } from "../constants/schema";

// Drag handle shown on sortable items
function DragHandle({ listeners, attributes }) {
  return (
    <button
      {...listeners}
      {...attributes}
      className="p-1.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing touch-none"
      tabIndex={-1}
      aria-label="Drag to reorder"
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
}

// Wraps a SectionCard with sortable drag-and-drop behaviour
function SortableSectionCard({ id, onRemove, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <SectionCard
        onRemove={onRemove}
        dragHandle={<DragHandle listeners={listeners} attributes={attributes} />}
      >
        {children}
      </SectionCard>
    </div>
  );
}

// Provides the DndContext + SortableContext for a list of items
function SortableList({ items, section, onReorder, renderItem }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = items.map((item, i) => item.id ?? String(i));

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    onReorder(section, ids.indexOf(active.id), ids.indexOf(over.id));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {items.map((item, idx) => renderItem(item, idx, ids[idx]))}
      </SortableContext>
    </DndContext>
  );
}

export default function ResumeEditForm({ resumeData, expandedSections, toggleSection, handlers }) {
  const {
    updateField, updateArrayItem, updateNestedArray, updateNestedObject,
    addToArray, removeFromArray, addToNestedArray, removeFromNestedArray,
    reorderArray,
  } = handlers;

  return (
    <div className="space-y-2">
      {/* CONTACT — fixed position, not draggable */}
      <Section title="Contact Information" expanded={expandedSections.contact} toggle={() => toggleSection("contact")}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Full Name" value={resumeData.contact.name} onChange={(e) => updateField("contact.name", e.target.value)} placeholder="John Doe" />
          <InputField label="Title" value={resumeData.contact.title} onChange={(e) => updateField("contact.title", e.target.value)} placeholder="Software Engineer" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Email" value={resumeData.contact.email} onChange={(e) => updateField("contact.email", e.target.value)} placeholder="john@example.com" />
          <InputField label="Location" value={resumeData.contact.location} onChange={(e) => updateField("contact.location", e.target.value)} placeholder="San Francisco, CA" />
        </div>

        <div>
          <label className="block text-gray-700 font-semibold mb-1 text-sm">Phone Numbers</label>
          <div className="space-y-1 mb-2">
            {resumeData.contact.phones.map((phone, idx) => (
              <div key={idx} className="flex w-full gap-2">
                <InputField type="text" value={phone}
                  onChange={(e) => {
                    const next = [...resumeData.contact.phones];
                    next[idx] = e.target.value;
                    updateField("contact.phones", next);
                  }}
                  placeholder="+1 (555) 123-4567"
                />
                <RemoveButton onClick={() => updateField("contact.phones", resumeData.contact.phones.filter((_, i) => i !== idx))} />
              </div>
            ))}
          </div>
          <AddButton onClick={() => updateField("contact.phones", [...resumeData.contact.phones, ""])} text="Add Phone" />
        </div>

        <div>
          <label className="block text-gray-700 font-semibold mb-1 text-sm">Social Profiles</label>
          <div className="space-y-1 mb-2">
            {resumeData.contact.profiles.map((profile, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-1">
                <InputField type="text" value={profile.platform}
                  onChange={(e) => {
                    const p = [...resumeData.contact.profiles];
                    p[idx] = { ...p[idx], platform: e.target.value };
                    updateField("contact.profiles", p);
                  }}
                  placeholder="LinkedIn"
                />
                <div className="flex gap-2">
                  <InputField type="text" value={profile.url}
                    onChange={(e) => {
                      const p = [...resumeData.contact.profiles];
                      p[idx] = { ...p[idx], url: e.target.value };
                      updateField("contact.profiles", p);
                    }}
                    placeholder="https://linkedin.com/in/..."
                  />
                  <RemoveButton onClick={() => updateField("contact.profiles", resumeData.contact.profiles.filter((_, i) => i !== idx))} />
                </div>
              </div>
            ))}
          </div>
          <AddButton onClick={() => updateField("contact.profiles", [...resumeData.contact.profiles, { platform: "", url: "" }])} text="Add Profile" />
        </div>
      </Section>

      {/* SUMMARY — fixed position, not draggable */}
      <Section title="Professional Summary" expanded={expandedSections.summary} toggle={() => toggleSection("summary")}>
        <TextareaField label="Summary" value={resumeData.summary} onChange={(e) => updateField("summary", e)} placeholder="Brief professional summary…" rows={5} />
      </Section>

      {/* EXPERIENCE */}
      <Section title="Work Experience" expanded={expandedSections.experience} toggle={() => toggleSection("experience")}>
        <SortableList items={resumeData.experience} section="experience" onReorder={reorderArray}
          renderItem={(job, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("experience", idx)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Job Title" value={job.title} onChange={(e) => updateArrayItem("experience", idx, "title", e.target.value)} placeholder="Software Engineer" />
                <InputField label="Company" value={job.company} onChange={(e) => updateArrayItem("experience", idx, "company", e.target.value)} placeholder="Tech Corp" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="Location" value={job.location} onChange={(e) => updateArrayItem("experience", idx, "location", e.target.value)} placeholder="New York, NY" />
                <InputField label="Start Date" value={job.date_range?.start || ""} onChange={(e) => updateNestedObject("experience", idx, "date_range", "start", e.target.value)} placeholder="Jan 2020" />
                <InputField label="End Date" value={job.date_range?.end || ""} onChange={(e) => updateNestedObject("experience", idx, "date_range", "end", e.target.value)} placeholder="Present" />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Responsibilities</label>
                <div className="space-y-1 mb-2">
                  {job.description?.map((desc, dIdx) => (
                    <div key={dIdx} className="flex gap-2">
                      <TextareaField value={desc} onChange={(e) => updateNestedArray("experience", idx, "description", dIdx, e)} placeholder="Describe your responsibility…" rows="2" />
                      <RemoveButton onClick={() => removeFromNestedArray("experience", idx, "description", dIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("experience", idx, "description", "")} text="Add Responsibility" />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Key Achievements</label>
                <div className="space-y-1 mb-2">
                  {job.achievements?.map((ach, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <TextareaField value={ach} onChange={(e) => updateNestedArray("experience", idx, "achievements", aIdx, e)} placeholder="Key achievement…" rows="2" />
                      <RemoveButton onClick={() => removeFromNestedArray("experience", idx, "achievements", aIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("experience", idx, "achievements", "")} text="Add Achievement" />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("experience", ITEM_TEMPLATES.job)} text="Add Job" />
      </Section>

      {/* EDUCATION */}
      <Section title="Education" expanded={expandedSections.education} toggle={() => toggleSection("education")}>
        <SortableList items={resumeData.education} section="education" onReorder={reorderArray}
          renderItem={(edu, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("education", idx)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Institution" value={edu.institution} onChange={(e) => updateArrayItem("education", idx, "institution", e.target.value)} placeholder="University Name" />
                <InputField label="City" value={edu.city} onChange={(e) => updateArrayItem("education", idx, "city", e.target.value)} placeholder="Boston, MA" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Degree" value={edu.degree} onChange={(e) => updateArrayItem("education", idx, "degree", e.target.value)} placeholder="Bachelor of Science" />
                <InputField label="Field of Study" value={edu.field_of_study} onChange={(e) => updateArrayItem("education", idx, "field_of_study", e.target.value)} placeholder="Computer Science" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="Start Date" value={edu.date_range?.start || ""} onChange={(e) => updateNestedObject("education", idx, "date_range", "start", e.target.value)} placeholder="Sep 2016" />
                <InputField label="End Date" value={edu.date_range?.end || ""} onChange={(e) => updateNestedObject("education", idx, "date_range", "end", e.target.value)} placeholder="May 2020" />
                <InputField label="GPA" value={edu.gpa} onChange={(e) => updateArrayItem("education", idx, "gpa", e.target.value)} placeholder="3.8/4.0" />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Relevant Coursework</label>
                <div className="space-y-1 mb-2">
                  {edu.coursework?.map((course, cIdx) => (
                    <div key={cIdx} className="flex gap-2">
                      <InputField type="text" value={course} onChange={(e) => updateNestedArray("education", idx, "coursework", cIdx, e.target.value)} placeholder="Course name" />
                      <RemoveButton onClick={() => removeFromNestedArray("education", idx, "coursework", cIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("education", idx, "coursework", "")} text="Add Course" />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("education", ITEM_TEMPLATES.education)} text="Add Education" />
      </Section>

      {/* SKILLS */}
      <Section title="Skills" expanded={expandedSections.skills} toggle={() => toggleSection("skills")}>
        {resumeData.skills.map((skill, idx) => (
          <div key={idx} className="grid grid-cols-3 gap-2 items-end">
            <InputField label="Skill Name" value={skill.name} onChange={(e) => updateArrayItem("skills", idx, "name", e.target.value)} placeholder="JavaScript" />
            <InputField label="Category" value={skill.category} onChange={(e) => updateArrayItem("skills", idx, "category", e.target.value)} placeholder="Programming" />
            <div className="flex gap-2 items-end">
              <InputField label="Proficiency" value={skill.proficiency} onChange={(e) => updateArrayItem("skills", idx, "proficiency", e.target.value)} placeholder="Expert" />
              <RemoveButton onClick={() => removeFromArray("skills", idx)} />
            </div>
          </div>
        ))}
        <AddButton onClick={() => addToArray("skills", ITEM_TEMPLATES.skill)} text="Add Skill" />
      </Section>

      {/* TOOLS */}
      <Section title="Tools & Technologies" expanded={expandedSections.tools} toggle={() => toggleSection("tools")}>
        {resumeData.tools.map((tool, idx) => (
          <div key={idx} className="grid grid-cols-2 gap-2 items-end">
            <InputField label="Tool Name" value={tool.name} onChange={(e) => updateArrayItem("tools", idx, "name", e.target.value)} placeholder="Docker" />
            <div className="flex gap-2 items-end">
              <InputField label="Category" value={tool.category} onChange={(e) => updateArrayItem("tools", idx, "category", e.target.value)} placeholder="DevOps" />
              <RemoveButton onClick={() => removeFromArray("tools", idx)} />
            </div>
          </div>
        ))}
        <AddButton onClick={() => addToArray("tools", ITEM_TEMPLATES.tool)} text="Add Tool" />
      </Section>

      {/* PROJECTS */}
      <Section title="Projects" expanded={expandedSections.projects} toggle={() => toggleSection("projects")}>
        <SortableList items={resumeData.projects} section="projects" onReorder={reorderArray}
          renderItem={(project, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("projects", idx)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Project Name" value={project.name} onChange={(e) => updateArrayItem("projects", idx, "name", e.target.value)} placeholder="E-commerce Platform" />
                <InputField label="Role" value={project.role} onChange={(e) => updateArrayItem("projects", idx, "role", e.target.value)} placeholder="Lead Developer" />
              </div>
              <TextareaField label="Description" value={project.description} onChange={(e) => updateArrayItem("projects", idx, "description", e)} placeholder="Project description…" rows={3} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="Date" value={project.date} onChange={(e) => updateArrayItem("projects", idx, "date", e.target.value)} placeholder="2023" />
                <InputField label="URL" value={project.url} onChange={(e) => updateArrayItem("projects", idx, "url", e.target.value)} placeholder="https://…" />
                <InputField label="GitHub" value={project.github} onChange={(e) => updateArrayItem("projects", idx, "github", e.target.value)} placeholder="github.com/…" />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Technologies Used</label>
                <div className="space-y-1 mb-2">
                  {project.technologies?.map((tech, tIdx) => (
                    <div key={tIdx} className="flex gap-2">
                      <InputField type="text" value={tech} onChange={(e) => updateNestedArray("projects", idx, "technologies", tIdx, e.target.value)} placeholder="React" />
                      <RemoveButton onClick={() => removeFromNestedArray("projects", idx, "technologies", tIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("projects", idx, "technologies", "")} text="Add Technology" />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Key Highlights</label>
                <div className="space-y-1 mb-2">
                  {project.highlights?.map((h, hIdx) => (
                    <div key={hIdx} className="flex gap-2">
                      <TextareaField value={h} onChange={(e) => updateNestedArray("projects", idx, "highlights", hIdx, e)} rows={2} placeholder="Achievement or feature…" />
                      <RemoveButton onClick={() => removeFromNestedArray("projects", idx, "highlights", hIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("projects", idx, "highlights", "")} text="Add Highlight" />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("projects", ITEM_TEMPLATES.project)} text="Add Project" />
      </Section>

      {/* CERTIFICATIONS */}
      <Section title="Certifications" expanded={expandedSections.certifications} toggle={() => toggleSection("certifications")}>
        <SortableList items={resumeData.certifications} section="certifications" onReorder={reorderArray}
          renderItem={(cert, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("certifications", idx)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Certification Name" value={cert.name} onChange={(e) => updateArrayItem("certifications", idx, "name", e.target.value)} placeholder="AWS Certified Solutions Architect" />
                <InputField label="Issuer" value={cert.issuer} onChange={(e) => updateArrayItem("certifications", idx, "issuer", e.target.value)} placeholder="Amazon Web Services" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="Date Issued" value={cert.date} onChange={(e) => updateArrayItem("certifications", idx, "date", e.target.value)} placeholder="Jan 2023" />
                <InputField label="Expiry Date" value={cert.expiry_date} onChange={(e) => updateArrayItem("certifications", idx, "expiry_date", e.target.value)} placeholder="Jan 2026" />
                <InputField label="Credential ID" value={cert.credential_id} onChange={(e) => updateArrayItem("certifications", idx, "credential_id", e.target.value)} placeholder="ABC123XYZ" />
              </div>
              <InputField label="Verification URL" value={cert.url} onChange={(e) => updateArrayItem("certifications", idx, "url", e.target.value)} placeholder="https://…" />
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("certifications", ITEM_TEMPLATES.certification)} text="Add Certification" />
      </Section>

      {/* LANGUAGES */}
      <Section title="Languages" expanded={expandedSections.languages} toggle={() => toggleSection("languages")}>
        {resumeData.languages.map((lang, idx) => (
          <div key={idx} className="grid grid-cols-2 gap-2 items-end">
            <InputField label="Language" value={lang.language} onChange={(e) => updateArrayItem("languages", idx, "language", e.target.value)} placeholder="English" />
            <div className="flex gap-2 items-end">
              <InputField label="Proficiency" value={lang.proficiency} onChange={(e) => updateArrayItem("languages", idx, "proficiency", e.target.value)} placeholder="Native" />
              <RemoveButton onClick={() => removeFromArray("languages", idx)} />
            </div>
          </div>
        ))}
        <AddButton onClick={() => addToArray("languages", ITEM_TEMPLATES.language)} text="Add Language" />
      </Section>

      {/* AWARDS */}
      <Section title="Awards & Honors" expanded={expandedSections.awards} toggle={() => toggleSection("awards")}>
        <div className="space-y-1 mb-2">
          {resumeData.awards.map((award, idx) => (
            <div key={idx} className="flex gap-2">
              <TextareaField value={award}
                onChange={(e) => {
                  const next = [...resumeData.awards];
                  next[idx] = e;
                  updateField("awards", next);
                }}
                placeholder="Award name and description…" rows="2"
              />
              <RemoveButton onClick={() => removeFromArray("awards", idx)} />
            </div>
          ))}
        </div>
        <AddButton onClick={() => addToArray("awards", "")} text="Add Award" />
      </Section>

      {/* ACHIEVEMENTS */}
      <Section title="Key Achievements" expanded={expandedSections.achievements} toggle={() => toggleSection("achievements")}>
        <div className="space-y-1 mb-2">
          {resumeData.achievements.map((ach, idx) => (
            <div key={idx} className="flex gap-2">
              <TextareaField value={ach}
                onChange={(e) => {
                  const next = [...resumeData.achievements];
                  next[idx] = e;
                  updateField("achievements", next);
                }}
                placeholder="Achievement…" rows="2"
              />
              <RemoveButton onClick={() => removeFromArray("achievements", idx)} />
            </div>
          ))}
        </div>
        <AddButton onClick={() => addToArray("achievements", "")} text="Add Achievement" />
      </Section>

      {/* VOLUNTEER */}
      <Section title="Volunteer Experience" expanded={expandedSections.volunteer} toggle={() => toggleSection("volunteer")}>
        <SortableList items={resumeData.volunteer} section="volunteer" onReorder={reorderArray}
          renderItem={(vol, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("volunteer", idx)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Organization" value={vol.organization} onChange={(e) => updateArrayItem("volunteer", idx, "organization", e.target.value)} placeholder="Non-Profit Name" />
                <InputField label="Role" value={vol.role} onChange={(e) => updateArrayItem("volunteer", idx, "role", e.target.value)} placeholder="Volunteer Position" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Start Date" value={vol.date_range?.start || ""} onChange={(e) => updateNestedObject("volunteer", idx, "date_range", "start", e.target.value)} placeholder="Jan 2022" />
                <InputField label="End Date" value={vol.date_range?.end || ""} onChange={(e) => updateNestedObject("volunteer", idx, "date_range", "end", e.target.value)} placeholder="Present" />
              </div>
              <TextareaField label="Description" value={vol.description} onChange={(e) => updateArrayItem("volunteer", idx, "description", e)} placeholder="Volunteer work description…" rows={3} />
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Achievements</label>
                <div className="space-y-1 mb-2">
                  {vol.achievements?.map((ach, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <TextareaField value={ach} onChange={(e) => updateNestedArray("volunteer", idx, "achievements", aIdx, e)} placeholder="Achievement…" rows="2" />
                      <RemoveButton onClick={() => removeFromNestedArray("volunteer", idx, "achievements", aIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("volunteer", idx, "achievements", "")} text="Add Achievement" />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("volunteer", ITEM_TEMPLATES.volunteer)} text="Add Volunteer Experience" />
      </Section>

      {/* HOBBIES */}
      <Section title="Hobbies & Interests" expanded={expandedSections.hobbies} toggle={() => toggleSection("hobbies")}>
        {resumeData.hobbies.map((hobby, idx) => (
          <div key={idx} className="grid grid-cols-2 gap-2 items-end">
            <InputField label="Hobby" value={hobby.name} onChange={(e) => updateArrayItem("hobbies", idx, "name", e.target.value)} placeholder="Photography" />
            <div className="flex gap-2 items-end">
              <InputField label="Description" value={hobby.description} onChange={(e) => updateArrayItem("hobbies", idx, "description", e.target.value)} placeholder="Brief description" />
              <RemoveButton onClick={() => removeFromArray("hobbies", idx)} />
            </div>
          </div>
        ))}
        <AddButton onClick={() => addToArray("hobbies", ITEM_TEMPLATES.hobby)} text="Add Hobby" />
      </Section>

      {/* PUBLICATIONS */}
      <Section title="Publications" expanded={expandedSections.publications} toggle={() => toggleSection("publications")}>
        <SortableList items={resumeData.publications} section="publications" onReorder={reorderArray}
          renderItem={(pub, idx, sortId) => (
            <SortableSectionCard key={sortId} id={sortId} onRemove={() => removeFromArray("publications", idx)}>
              <InputField label="Title" value={pub.title} onChange={(e) => updateArrayItem("publications", idx, "title", e.target.value)} placeholder="Research Paper Title" />
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">Authors</label>
                <div className="space-y-1 mb-2">
                  {pub.authors?.map((author, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <InputField type="text" value={author} onChange={(e) => updateNestedArray("publications", idx, "authors", aIdx, e.target.value)} placeholder="Author name" />
                      <RemoveButton onClick={() => removeFromNestedArray("publications", idx, "authors", aIdx)} />
                    </div>
                  ))}
                </div>
                <AddButton onClick={() => addToNestedArray("publications", idx, "authors", "")} text="Add Author" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="Venue" value={pub.venue} onChange={(e) => updateArrayItem("publications", idx, "venue", e.target.value)} placeholder="Journal/Conference Name" />
                <InputField label="Date" value={pub.date} onChange={(e) => updateArrayItem("publications", idx, "date", e.target.value)} placeholder="2023" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField label="URL" value={pub.url} onChange={(e) => updateArrayItem("publications", idx, "url", e.target.value)} placeholder="https://…" />
                <InputField label="DOI" value={pub.doi} onChange={(e) => updateArrayItem("publications", idx, "doi", e.target.value)} placeholder="10.1000/xyz123" />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton onClick={() => addToArray("publications", ITEM_TEMPLATES.publication)} text="Add Publication" />
      </Section>
    </div>
  );
}
