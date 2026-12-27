"use client";

/**
 * ResumeEditForm — full resume editing form.
 *
 * Changes from original:
 *  - Accepts two new props: `sectionOrder` (string[]) and `reorderSections`
 *    (fromIdx, toIdx) => void — both come from useResumeEditor.
 *  - The reorderable sections (everything except Contact and Summary, which
 *    are always pinned at the top) are wrapped in a top-level DnD context.
 *    Each section card gets a section-level drag handle in its header so the
 *    user can grab the whole section and move it above/below other sections.
 *  - The section-level drag handle is a ≡ icon at the far left of the section
 *    header, styled to be visually distinct from the item-level GripVertical
 *    handles inside each section.
 *  - All item-level DnD (skills, tools, etc.) is unchanged.
 *  - The SECTION_MAP maps every section key to its JSX — unchanged content.
 */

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

// ---------------------------------------------------------------------------
// Shared drag handle (item-level, unchanged)
// ---------------------------------------------------------------------------
function DragHandle({ listeners, attributes }) {
  return (
    <button
      {...listeners}
      {...attributes}
      className="p-1.5 text-gray-500 hover:text-gray-600 cursor-grab active:cursor-grabbing touch-none flex-shrink-0"
      tabIndex={-1}
      aria-label="Drag to reorder"
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
}

// ---------------------------------------------------------------------------
// SortableSectionCard — card with item drag handle (unchanged)
// ---------------------------------------------------------------------------
function SortableSectionCard({ id, onRemove, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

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
        dragHandle={
          <DragHandle listeners={listeners} attributes={attributes} />
        }
      >
        {children}
      </SectionCard>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SortableRow — lightweight sortable row for simple items (unchanged)
// ---------------------------------------------------------------------------
function SortableRow({ id, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        display: "flex",
        alignItems: "flex-end",
        gap: "6px",
      }}
    >
      <div className="flex-shrink-0 self-center pb-1">
        <DragHandle listeners={listeners} attributes={attributes} />
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SortableList — DnD provider for item lists (unchanged)
// ---------------------------------------------------------------------------
function SortableList({ items, onReorder, renderItem, rowMode = false }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const ids = items.map((item, i) => item?.id ?? item?.__id ?? String(i));

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    const fromIdx = ids.indexOf(active.id);
    const toIdx = ids.indexOf(over.id);
    if (fromIdx !== -1 && toIdx !== -1) onReorder(fromIdx, toIdx);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {items.map((item, idx) => renderItem(item, idx, ids[idx]))}
      </SortableContext>
    </DndContext>
  );
}

// ---------------------------------------------------------------------------
// reorderFlatArray helper (unchanged)
// ---------------------------------------------------------------------------
function reorderFlatArray(updateField, fieldPath, arr, fromIdx, toIdx) {
  const next = [...arr];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  updateField(fieldPath, next);
}

// ---------------------------------------------------------------------------
// SortableSectionWrapper — NEW
//
// Wraps an entire Section in a sortable context for top-level section reorder.
// The drag handle is a wider grab zone shown to the LEFT of the section header.
// We inject it via the Section component's optional `sectionDragHandle` prop
// (see below — we add this prop to the Section component call, which is just
// passed through to the collapse header row).
//
// If your Section component doesn't accept a left-side extra, we render the
// drag handle OUTSIDE Section but visually grouped with it via a wrapper div.
// ---------------------------------------------------------------------------
function SortableSectionWrapper({ id, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        // Lift slightly while dragging for visual feedback
        boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.12)" : undefined,
        borderRadius: isDragging ? "8px" : undefined,
        background: isDragging ? "#faf5ff" : undefined,
        zIndex: isDragging ? 50 : undefined,
        position: "relative",
      }}
    >
      {/* Section-level drag handle — sits top-right of the section block */}
      <button
        {...listeners}
        {...attributes}
        className="
          absolute left-2 top-4
          p-1 rounded
          text-purple-500 hover:text-purple-600
          cursor-grab active:cursor-grabbing
          touch-none z-10
          transition-colors
        "
        tabIndex={-1}
        aria-label="Drag to reorder section"
        title="Drag to reorder this section"
      >
        {/* Two stacked grip lines — visually different from item-level handle */}
        <svg width="12" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="2" y="3" width="12" height="1.5" rx="0.75" />
          <rect x="2" y="7.25" width="12" height="1.5" rx="0.75" />
          <rect x="2" y="11.5" width="12" height="1.5" rx="0.75" />
        </svg>
      </button>

      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main form
// ---------------------------------------------------------------------------
export default function ResumeEditForm({
  resumeData,
  expandedSections,
  toggleSection,
  handlers,
  // ── NEW props ──
  sectionOrder, // string[] from useResumeEditor
  reorderSections, // (fromIdx, toIdx) => void from useResumeEditor
}) {
  const {
    updateField,
    updateArrayItem,
    updateNestedArray,
    updateNestedObject,
    addToArray,
    removeFromArray,
    addToNestedArray,
    removeFromNestedArray,
    reorderArray,
  } = handlers;

  const makeReorder = (section) => (fromIdx, toIdx) =>
    reorderArray(section, fromIdx, toIdx);

  const handleReorderFlat = (fieldPath, arr, fromIdx, toIdx) =>
    reorderFlatArray(updateField, fieldPath, arr, fromIdx, toIdx);

  // ---------------------------------------------------------------------------
  // SECTION_MAP — each key maps to the JSX for that section.
  // Content is identical to the original; just extracted into a lookup so the
  // render loop below can iterate sectionOrder instead of being hardcoded.
  // ---------------------------------------------------------------------------
  const SECTION_MAP = {
    // ── EXPERIENCE ────────────────────────────────────────────────────────────
    experience: (
      <Section
        key="experience"
        title="Work Experience"
        expanded={expandedSections.experience}
        toggle={() => toggleSection("experience")}
      >
        <SortableList
          items={resumeData.experience}
          onReorder={makeReorder("experience")}
          renderItem={(job, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("experience", idx)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Job Title"
                  value={job.title}
                  onChange={(e) =>
                    updateArrayItem("experience", idx, "title", e.target.value)
                  }
                  placeholder="Software Engineer"
                />
                <InputField
                  label="Company"
                  value={job.company}
                  onChange={(e) =>
                    updateArrayItem(
                      "experience",
                      idx,
                      "company",
                      e.target.value,
                    )
                  }
                  placeholder="Tech Corp"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField
                  label="Location"
                  value={job.location}
                  onChange={(e) =>
                    updateArrayItem(
                      "experience",
                      idx,
                      "location",
                      e.target.value,
                    )
                  }
                  placeholder="Lahore, Pakistan"
                />
                <InputField
                  label="Start Date"
                  value={job.date_range?.start || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "experience",
                      idx,
                      "date_range",
                      "start",
                      e.target.value,
                    )
                  }
                  placeholder="Jan 2020"
                />
                <InputField
                  label="End Date"
                  value={job.date_range?.end || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "experience",
                      idx,
                      "date_range",
                      "end",
                      e.target.value,
                    )
                  }
                  placeholder="Present"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Responsibilities
                </label>
                <div className="space-y-1 mb-2">
                  {job.description?.map((desc, dIdx) => (
                    <div key={dIdx} className="flex gap-2">
                      <TextareaField
                        value={desc}
                        onChange={(e) =>
                          updateNestedArray(
                            "experience",
                            idx,
                            "description",
                            dIdx,
                            e,
                          )
                        }
                        placeholder="Describe your responsibility…"
                        rows="2"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "experience",
                            idx,
                            "description",
                            dIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("experience", idx, "description", "")
                  }
                  text="Add Responsibility"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Key Achievements
                </label>
                <div className="space-y-1 mb-2">
                  {job.achievements?.map((ach, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <TextareaField
                        value={ach}
                        onChange={(e) =>
                          updateNestedArray(
                            "experience",
                            idx,
                            "achievements",
                            aIdx,
                            e,
                          )
                        }
                        placeholder="Key achievement…"
                        rows="2"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "experience",
                            idx,
                            "achievements",
                            aIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("experience", idx, "achievements", "")
                  }
                  text="Add Achievement"
                />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() => addToArray("experience", ITEM_TEMPLATES.job)}
          text="Add Job"
        />
      </Section>
    ),

    // ── EDUCATION ─────────────────────────────────────────────────────────────
    education: (
      <Section
        key="education"
        title="Education"
        expanded={expandedSections.education}
        toggle={() => toggleSection("education")}
      >
        <SortableList
          items={resumeData.education}
          onReorder={makeReorder("education")}
          renderItem={(edu, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("education", idx)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Institution"
                  value={edu.institution}
                  onChange={(e) =>
                    updateArrayItem(
                      "education",
                      idx,
                      "institution",
                      e.target.value,
                    )
                  }
                  placeholder="University Name"
                />
                <InputField
                  label="City"
                  value={edu.city}
                  onChange={(e) =>
                    updateArrayItem("education", idx, "city", e.target.value)
                  }
                  placeholder="Lahore"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Degree"
                  value={edu.degree}
                  onChange={(e) =>
                    updateArrayItem("education", idx, "degree", e.target.value)
                  }
                  placeholder="Bachelor of Science"
                />
                <InputField
                  label="Field of Study"
                  value={edu.field_of_study}
                  onChange={(e) =>
                    updateArrayItem(
                      "education",
                      idx,
                      "field_of_study",
                      e.target.value,
                    )
                  }
                  placeholder="Computer Science"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField
                  label="Start Date"
                  value={edu.date_range?.start || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "education",
                      idx,
                      "date_range",
                      "start",
                      e.target.value,
                    )
                  }
                  placeholder="Sep 2020"
                />
                <InputField
                  label="End Date"
                  value={edu.date_range?.end || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "education",
                      idx,
                      "date_range",
                      "end",
                      e.target.value,
                    )
                  }
                  placeholder="Jun 2024"
                />
                <InputField
                  label="CGPA"
                  value={edu.gpa}
                  onChange={(e) =>
                    updateArrayItem("education", idx, "gpa", e.target.value)
                  }
                  placeholder="3.8/4.0"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Relevant Coursework
                </label>
                <div className="space-y-1 mb-2">
                  {edu.coursework?.map((course, cIdx) => (
                    <div key={cIdx} className="flex gap-2">
                      <InputField
                        type="text"
                        value={course}
                        onChange={(e) =>
                          updateNestedArray(
                            "education",
                            idx,
                            "coursework",
                            cIdx,
                            e.target.value,
                          )
                        }
                        placeholder="Course name"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "education",
                            idx,
                            "coursework",
                            cIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("education", idx, "coursework", "")
                  }
                  text="Add Course"
                />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() => addToArray("education", ITEM_TEMPLATES.education)}
          text="Add Education"
        />
      </Section>
    ),

    // ── SKILLS ────────────────────────────────────────────────────────────────
    skills: (
      <Section
        key="skills"
        title="Skills"
        expanded={expandedSections.skills}
        toggle={() => toggleSection("skills")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.skills.map((s, i) => ({
              ...s,
              __id: s.id || s.__id || `skill-${i}`,
            }))}
            onReorder={makeReorder("skills")}
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end w-full">
                  <InputField
                    label="Skill Name"
                    value={resumeData.skills[idx]?.name}
                    onChange={(e) =>
                      updateArrayItem("skills", idx, "name", e.target.value)
                    }
                    placeholder="JavaScript"
                  />
                  <InputField
                    label="Category"
                    value={resumeData.skills[idx]?.category}
                    onChange={(e) =>
                      updateArrayItem("skills", idx, "category", e.target.value)
                    }
                    placeholder="Programming"
                  />
                  <div className="flex gap-2 items-end">
                    <InputField
                      label="Proficiency"
                      value={resumeData.skills[idx]?.proficiency}
                      onChange={(e) =>
                        updateArrayItem(
                          "skills",
                          idx,
                          "proficiency",
                          e.target.value,
                        )
                      }
                      placeholder="Expert"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("skills", idx)}
                    />
                  </div>
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton
          onClick={() => addToArray("skills", ITEM_TEMPLATES.skill)}
          text="Add Skill"
        />
      </Section>
    ),

    // ── TOOLS ─────────────────────────────────────────────────────────────────
    tools: (
      <Section
        key="tools"
        title="Tools & Technologies"
        expanded={expandedSections.tools}
        toggle={() => toggleSection("tools")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.tools.map((t, i) => ({
              ...t,
              __id: t.id || t.__id || `tool-${i}`,
            }))}
            onReorder={makeReorder("tools")}
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end w-full">
                  <InputField
                    label="Tool Name"
                    value={resumeData.tools[idx]?.name}
                    onChange={(e) =>
                      updateArrayItem("tools", idx, "name", e.target.value)
                    }
                    placeholder="Docker"
                  />
                  <div className="flex gap-2 items-end">
                    <InputField
                      label="Category"
                      value={resumeData.tools[idx]?.category}
                      onChange={(e) =>
                        updateArrayItem(
                          "tools",
                          idx,
                          "category",
                          e.target.value,
                        )
                      }
                      placeholder="DevOps"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("tools", idx)}
                    />
                  </div>
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton
          onClick={() => addToArray("tools", ITEM_TEMPLATES.tool)}
          text="Add Tool"
        />
      </Section>
    ),

    // ── PROJECTS ──────────────────────────────────────────────────────────────
    projects: (
      <Section
        key="projects"
        title="Projects"
        expanded={expandedSections.projects}
        toggle={() => toggleSection("projects")}
      >
        <SortableList
          items={resumeData.projects}
          onReorder={makeReorder("projects")}
          renderItem={(project, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("projects", idx)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Project Name"
                  value={project.name}
                  onChange={(e) =>
                    updateArrayItem("projects", idx, "name", e.target.value)
                  }
                  placeholder="E-commerce Platform"
                />
                <InputField
                  label="Role"
                  value={project.role}
                  onChange={(e) =>
                    updateArrayItem("projects", idx, "role", e.target.value)
                  }
                  placeholder="Lead Developer"
                />
              </div>
              <TextareaField
                label="Description"
                value={project.description}
                onChange={(e) =>
                  updateArrayItem("projects", idx, "description", e)
                }
                placeholder="Project description…"
                rows={3}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField
                  label="Date"
                  value={project.date}
                  onChange={(e) =>
                    updateArrayItem("projects", idx, "date", e.target.value)
                  }
                  placeholder="2024"
                />
                <InputField
                  label="Live URL"
                  value={project.url}
                  onChange={(e) =>
                    updateArrayItem("projects", idx, "url", e.target.value)
                  }
                  placeholder="https://myproject.com"
                />
                <InputField
                  label="GitHub URL"
                  value={project.github}
                  onChange={(e) =>
                    updateArrayItem("projects", idx, "github", e.target.value)
                  }
                  placeholder="https://github.com/…"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Technologies Used
                </label>
                <div className="space-y-1 mb-2">
                  {project.technologies?.map((tech, tIdx) => (
                    <div key={tIdx} className="flex gap-2">
                      <InputField
                        type="text"
                        value={tech}
                        onChange={(e) =>
                          updateNestedArray(
                            "projects",
                            idx,
                            "technologies",
                            tIdx,
                            e.target.value,
                          )
                        }
                        placeholder="React"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "projects",
                            idx,
                            "technologies",
                            tIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("projects", idx, "technologies", "")
                  }
                  text="Add Technology"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Key Highlights
                </label>
                <div className="space-y-1 mb-2">
                  {project.highlights?.map((h, hIdx) => (
                    <div key={hIdx} className="flex gap-2">
                      <TextareaField
                        value={h}
                        onChange={(e) =>
                          updateNestedArray(
                            "projects",
                            idx,
                            "highlights",
                            hIdx,
                            e,
                          )
                        }
                        rows={2}
                        placeholder="Achievement or feature…"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "projects",
                            idx,
                            "highlights",
                            hIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("projects", idx, "highlights", "")
                  }
                  text="Add Highlight"
                />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() => addToArray("projects", ITEM_TEMPLATES.project)}
          text="Add Project"
        />
      </Section>
    ),

    // ── CERTIFICATIONS ────────────────────────────────────────────────────────
    certifications: (
      <Section
        key="certifications"
        title="Certifications"
        expanded={expandedSections.certifications}
        toggle={() => toggleSection("certifications")}
      >
        <SortableList
          items={resumeData.certifications}
          onReorder={makeReorder("certifications")}
          renderItem={(cert, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("certifications", idx)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Certification Name"
                  value={cert.name}
                  onChange={(e) =>
                    updateArrayItem(
                      "certifications",
                      idx,
                      "name",
                      e.target.value,
                    )
                  }
                  placeholder="AWS Certified Solutions Architect"
                />
                <InputField
                  label="Issuing Organisation"
                  value={cert.issuer}
                  onChange={(e) =>
                    updateArrayItem(
                      "certifications",
                      idx,
                      "issuer",
                      e.target.value,
                    )
                  }
                  placeholder="Amazon Web Services"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField
                  label="Date Issued"
                  value={cert.date}
                  onChange={(e) =>
                    updateArrayItem(
                      "certifications",
                      idx,
                      "date",
                      e.target.value,
                    )
                  }
                  placeholder="Jan 2023"
                />
                <InputField
                  label="Expiry Date"
                  value={cert.expiry_date}
                  onChange={(e) =>
                    updateArrayItem(
                      "certifications",
                      idx,
                      "expiry_date",
                      e.target.value,
                    )
                  }
                  placeholder="Jan 2026"
                />
                <InputField
                  label="Credential ID"
                  value={cert.credential_id}
                  onChange={(e) =>
                    updateArrayItem(
                      "certifications",
                      idx,
                      "credential_id",
                      e.target.value,
                    )
                  }
                  placeholder="ABC-123-XYZ"
                />
              </div>
              <InputField
                label="Verification URL"
                value={cert.url}
                onChange={(e) =>
                  updateArrayItem("certifications", idx, "url", e.target.value)
                }
                placeholder="https://…"
              />
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() =>
            addToArray("certifications", ITEM_TEMPLATES.certification)
          }
          text="Add Certification"
        />
      </Section>
    ),

    // ── LANGUAGES ─────────────────────────────────────────────────────────────
    languages: (
      <Section
        key="languages"
        title="Languages"
        expanded={expandedSections.languages}
        toggle={() => toggleSection("languages")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.languages.map((l, i) => ({
              ...l,
              __id: l.__id || `lang-${i}`,
            }))}
            onReorder={makeReorder("languages")}
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end w-full">
                  <InputField
                    label="Language"
                    value={resumeData.languages[idx]?.language}
                    onChange={(e) =>
                      updateArrayItem(
                        "languages",
                        idx,
                        "language",
                        e.target.value,
                      )
                    }
                    placeholder="English"
                  />
                  <div className="flex gap-2 items-end">
                    <InputField
                      label="Proficiency"
                      value={resumeData.languages[idx]?.proficiency}
                      onChange={(e) =>
                        updateArrayItem(
                          "languages",
                          idx,
                          "proficiency",
                          e.target.value,
                        )
                      }
                      placeholder="Native / Fluent"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("languages", idx)}
                    />
                  </div>
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton
          onClick={() => addToArray("languages", ITEM_TEMPLATES.language)}
          text="Add Language"
        />
      </Section>
    ),

    // ── AWARDS ────────────────────────────────────────────────────────────────
    awards: (
      <Section
        key="awards"
        title="Awards & Honours"
        expanded={expandedSections.awards}
        toggle={() => toggleSection("awards")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.awards.map((a, i) => ({
              __value: a,
              __id: `award-${i}-${a.slice(0, 8)}`,
            }))}
            onReorder={(from, to) =>
              handleReorderFlat("awards", resumeData.awards, from, to)
            }
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="flex gap-2 w-full">
                  <TextareaField
                    value={resumeData.awards[idx]}
                    onChange={(e) => {
                      const next = [...resumeData.awards];
                      next[idx] = e;
                      updateField("awards", next);
                    }}
                    placeholder="Award name and description…"
                    rows="2"
                  />
                  <RemoveButton
                    onClick={() => removeFromArray("awards", idx)}
                  />
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton onClick={() => addToArray("awards", "")} text="Add Award" />
      </Section>
    ),

    // ── ACHIEVEMENTS ──────────────────────────────────────────────────────────
    achievements: (
      <Section
        key="achievements"
        title="Key Achievements"
        expanded={expandedSections.achievements}
        toggle={() => toggleSection("achievements")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.achievements.map((a, i) => ({
              __value: a,
              __id: `ach-${i}-${(a || "").slice(0, 8)}`,
            }))}
            onReorder={(from, to) =>
              handleReorderFlat(
                "achievements",
                resumeData.achievements,
                from,
                to,
              )
            }
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="flex gap-2 w-full">
                  <TextareaField
                    value={resumeData.achievements[idx]}
                    onChange={(e) => {
                      const next = [...resumeData.achievements];
                      next[idx] = e;
                      updateField("achievements", next);
                    }}
                    placeholder="Achievement…"
                    rows="2"
                  />
                  <RemoveButton
                    onClick={() => removeFromArray("achievements", idx)}
                  />
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton
          onClick={() => addToArray("achievements", "")}
          text="Add Achievement"
        />
      </Section>
    ),

    // ── VOLUNTEER ─────────────────────────────────────────────────────────────
    volunteer: (
      <Section
        key="volunteer"
        title="Volunteer Experience"
        expanded={expandedSections.volunteer}
        toggle={() => toggleSection("volunteer")}
      >
        <SortableList
          items={resumeData.volunteer}
          onReorder={makeReorder("volunteer")}
          renderItem={(vol, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("volunteer", idx)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Organisation"
                  value={vol.organization}
                  onChange={(e) =>
                    updateArrayItem(
                      "volunteer",
                      idx,
                      "organization",
                      e.target.value,
                    )
                  }
                  placeholder="Non-Profit Name"
                />
                <InputField
                  label="Role"
                  value={vol.role}
                  onChange={(e) =>
                    updateArrayItem("volunteer", idx, "role", e.target.value)
                  }
                  placeholder="Volunteer Position"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Start Date"
                  value={vol.date_range?.start || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "volunteer",
                      idx,
                      "date_range",
                      "start",
                      e.target.value,
                    )
                  }
                  placeholder="Jan 2022"
                />
                <InputField
                  label="End Date"
                  value={vol.date_range?.end || ""}
                  onChange={(e) =>
                    updateNestedObject(
                      "volunteer",
                      idx,
                      "date_range",
                      "end",
                      e.target.value,
                    )
                  }
                  placeholder="Present"
                />
              </div>
              <TextareaField
                label="Description"
                value={vol.description}
                onChange={(e) =>
                  updateArrayItem("volunteer", idx, "description", e)
                }
                placeholder="Volunteer work description…"
                rows={3}
              />
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Achievements
                </label>
                <div className="space-y-1 mb-2">
                  {vol.achievements?.map((ach, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <TextareaField
                        value={ach}
                        onChange={(e) =>
                          updateNestedArray(
                            "volunteer",
                            idx,
                            "achievements",
                            aIdx,
                            e,
                          )
                        }
                        placeholder="Achievement…"
                        rows="2"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "volunteer",
                            idx,
                            "achievements",
                            aIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("volunteer", idx, "achievements", "")
                  }
                  text="Add Achievement"
                />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() => addToArray("volunteer", ITEM_TEMPLATES.volunteer)}
          text="Add Volunteer Experience"
        />
      </Section>
    ),

    // ── HOBBIES ───────────────────────────────────────────────────────────────
    hobbies: (
      <Section
        key="hobbies"
        title="Hobbies & Interests"
        expanded={expandedSections.hobbies}
        toggle={() => toggleSection("hobbies")}
      >
        <div className="space-y-1 mb-2">
          <SortableList
            items={resumeData.hobbies.map((h, i) => ({
              ...h,
              __id: h.__id || `hobby-${i}`,
            }))}
            onReorder={makeReorder("hobbies")}
            rowMode
            renderItem={(item, idx) => (
              <SortableRow key={item.__id} id={item.__id}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end w-full">
                  <InputField
                    label="Hobby"
                    value={resumeData.hobbies[idx]?.name}
                    onChange={(e) =>
                      updateArrayItem("hobbies", idx, "name", e.target.value)
                    }
                    placeholder="Photography"
                  />
                  <div className="flex gap-2 items-end">
                    <InputField
                      label="Brief Description"
                      value={resumeData.hobbies[idx]?.description}
                      onChange={(e) =>
                        updateArrayItem(
                          "hobbies",
                          idx,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Landscape & street"
                    />
                    <RemoveButton
                      onClick={() => removeFromArray("hobbies", idx)}
                    />
                  </div>
                </div>
              </SortableRow>
            )}
          />
        </div>
        <AddButton
          onClick={() => addToArray("hobbies", ITEM_TEMPLATES.hobby)}
          text="Add Hobby"
        />
      </Section>
    ),

    // ── PUBLICATIONS ──────────────────────────────────────────────────────────
    publications: (
      <Section
        key="publications"
        title="Publications"
        expanded={expandedSections.publications}
        toggle={() => toggleSection("publications")}
      >
        <SortableList
          items={resumeData.publications}
          onReorder={makeReorder("publications")}
          renderItem={(pub, idx, sortId) => (
            <SortableSectionCard
              key={sortId}
              id={sortId}
              onRemove={() => removeFromArray("publications", idx)}
            >
              <InputField
                label="Title"
                value={pub.title}
                onChange={(e) =>
                  updateArrayItem("publications", idx, "title", e.target.value)
                }
                placeholder="Research Paper Title"
              />
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-sm">
                  Authors
                </label>
                <div className="space-y-1 mb-2">
                  {pub.authors?.map((author, aIdx) => (
                    <div key={aIdx} className="flex gap-2">
                      <InputField
                        type="text"
                        value={author}
                        onChange={(e) =>
                          updateNestedArray(
                            "publications",
                            idx,
                            "authors",
                            aIdx,
                            e.target.value,
                          )
                        }
                        placeholder="Author name"
                      />
                      <RemoveButton
                        onClick={() =>
                          removeFromNestedArray(
                            "publications",
                            idx,
                            "authors",
                            aIdx,
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
                <AddButton
                  onClick={() =>
                    addToNestedArray("publications", idx, "authors", "")
                  }
                  text="Add Author"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Venue / Journal"
                  value={pub.venue}
                  onChange={(e) =>
                    updateArrayItem(
                      "publications",
                      idx,
                      "venue",
                      e.target.value,
                    )
                  }
                  placeholder="IEEE Transactions on…"
                />
                <InputField
                  label="Date"
                  value={pub.date}
                  onChange={(e) =>
                    updateArrayItem("publications", idx, "date", e.target.value)
                  }
                  placeholder="2023"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="URL"
                  value={pub.url}
                  onChange={(e) =>
                    updateArrayItem("publications", idx, "url", e.target.value)
                  }
                  placeholder="https://…"
                />
                <InputField
                  label="DOI"
                  value={pub.doi}
                  onChange={(e) =>
                    updateArrayItem("publications", idx, "doi", e.target.value)
                  }
                  placeholder="10.1000/xyz123"
                />
              </div>
            </SortableSectionCard>
          )}
        />
        <AddButton
          onClick={() => addToArray("publications", ITEM_TEMPLATES.publication)}
          text="Add Publication"
        />
      </Section>
    ),
  };

  // ---------------------------------------------------------------------------
  // Top-level section DnD sensors
  // ---------------------------------------------------------------------------
  const sectionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleSectionDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    const fromIdx = sectionOrder.indexOf(active.id);
    const toIdx = sectionOrder.indexOf(over.id);
    if (fromIdx !== -1 && toIdx !== -1) reorderSections(fromIdx, toIdx);
  }

  // Fallback: if sectionOrder / reorderSections not provided (backward compat),
  // render in the original hardcoded order without DnD.
  const orderedKeys = sectionOrder ?? [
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

  return (
    <div className="space-y-2">
      {/* ── PINNED: Contact & Summary always at top, never reorderable ── */}
      <Section
        title="Contact Information"
        expanded={expandedSections.contact}
        toggle={() => toggleSection("contact")}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Full Name"
            value={resumeData.contact.name}
            onChange={(e) => updateField("contact.name", e.target.value)}
            placeholder="John Doe"
          />
          <InputField
            label="Title / Designation"
            value={resumeData.contact.title}
            onChange={(e) => updateField("contact.title", e.target.value)}
            placeholder="Software Engineer"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Email"
            value={resumeData.contact.email}
            onChange={(e) => updateField("contact.email", e.target.value)}
            placeholder="john@example.com"
          />
          <InputField
            label="Location"
            value={resumeData.contact.location}
            onChange={(e) => updateField("contact.location", e.target.value)}
            placeholder="Lahore, Pakistan"
          />
        </div>
        <div>
          <label className="block text-gray-700 font-semibold mb-1 text-sm">
            Phone Numbers
          </label>
          <div className="space-y-1 mb-2">
            <SortableList
              items={resumeData.contact.phones.map((p, i) => ({
                __value: p,
                __id: `phone-${i}`,
              }))}
              onReorder={(from, to) =>
                handleReorderFlat(
                  "contact.phones",
                  resumeData.contact.phones,
                  from,
                  to,
                )
              }
              rowMode
              renderItem={(item, idx) => (
                <SortableRow key={item.__id} id={item.__id}>
                  <div className="flex gap-2 w-full">
                    <InputField
                      type="text"
                      value={resumeData.contact.phones[idx]}
                      onChange={(e) => {
                        const next = [...resumeData.contact.phones];
                        next[idx] = e.target.value;
                        updateField("contact.phones", next);
                      }}
                      placeholder="+92 300 1234567"
                    />
                    <RemoveButton
                      onClick={() =>
                        updateField(
                          "contact.phones",
                          resumeData.contact.phones.filter((_, i) => i !== idx),
                        )
                      }
                    />
                  </div>
                </SortableRow>
              )}
            />
          </div>
          <AddButton
            onClick={() =>
              updateField("contact.phones", [...resumeData.contact.phones, ""])
            }
            text="Add Phone"
          />
        </div>
        <div>
          <label className="block text-gray-700 font-semibold mb-1 text-sm">
            Social Profiles
          </label>
          <div className="space-y-1 mb-2">
            <SortableList
              items={resumeData.contact.profiles.map((p, i) => ({
                ...p,
                __id: p.__id || `profile-${i}`,
              }))}
              onReorder={(from, to) =>
                handleReorderFlat(
                  "contact.profiles",
                  resumeData.contact.profiles,
                  from,
                  to,
                )
              }
              rowMode
              renderItem={(item, idx) => (
                <SortableRow key={item.__id} id={item.__id}>
                  <div className="grid grid-cols-2 gap-1 w-full">
                    <InputField
                      type="text"
                      value={resumeData.contact.profiles[idx].platform}
                      onChange={(e) => {
                        const p = [...resumeData.contact.profiles];
                        p[idx] = { ...p[idx], platform: e.target.value };
                        updateField("contact.profiles", p);
                      }}
                      placeholder="LinkedIn"
                    />
                    <div className="flex gap-2">
                      <InputField
                        type="text"
                        value={resumeData.contact.profiles[idx].url}
                        onChange={(e) => {
                          const p = [...resumeData.contact.profiles];
                          p[idx] = { ...p[idx], url: e.target.value };
                          updateField("contact.profiles", p);
                        }}
                        placeholder="https://linkedin.com/in/…"
                      />
                      <RemoveButton
                        onClick={() =>
                          updateField(
                            "contact.profiles",
                            resumeData.contact.profiles.filter(
                              (_, i) => i !== idx,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                </SortableRow>
              )}
            />
          </div>
          <AddButton
            onClick={() =>
              updateField("contact.profiles", [
                ...resumeData.contact.profiles,
                { platform: "", url: "" },
              ])
            }
            text="Add Profile"
          />
        </div>
      </Section>

      <Section
        title="Professional Summary"
        expanded={expandedSections.summary}
        toggle={() => toggleSection("summary")}
      >
        <TextareaField
          label="Summary"
          value={resumeData.summary}
          onChange={(e) => updateField("summary", e)}
          placeholder="Brief professional summary…"
          rows={5}
        />
      </Section>

      {/* ── REORDERABLE SECTIONS wrapped in top-level DnD ── */}
      {reorderSections ? (
        <DndContext
          sensors={sectionSensors}
          collisionDetection={closestCenter}
          onDragEnd={handleSectionDragEnd}
        >
          <SortableContext
            items={orderedKeys}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {orderedKeys.map((key) =>
                SECTION_MAP[key] ? (
                  <SortableSectionWrapper key={key} id={key}>
                    {SECTION_MAP[key]}
                  </SortableSectionWrapper>
                ) : null,
              )}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        // Fallback if new props aren't wired up yet
        <div className="space-y-2">
          {orderedKeys.map((key) => SECTION_MAP[key] ?? null)}
        </div>
      )}
    </div>
  );
}
