"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  AchievementItem,
  CertificateItem,
  CodingProfileItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeValidationErrors,
} from "@/types/resume";
import {
  createEmptyAchievement,
  createEmptyCertificate,
  createEmptyCodingProfile,
  createEmptyEducation,
  createEmptyExperience,
  createEmptyProject,
} from "@/lib/resume/defaults";
import { Field, SelectInput, TextArea, TextInput } from "./FormControls";
import { Button } from "@/components/ui/Button";

function EmptyListState({
  title,
  description,
  actionLabel,
  onAdd,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAdd: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center">
      <p className="text-sm font-semibold text-navy-900">{title}</p>
      <p className="mt-1 text-xs text-slate-600">{description}</p>
      <Button variant="outline" size="sm" onClick={onAdd} className="mt-3.5">
        <Plus className="h-4 w-4" />
        {actionLabel}
      </Button>
    </div>
  );
}

export function AdditionalEducationEditor({
  items,
  errors,
  onChange,
}: {
  items: EducationItem[];
  errors: ResumeValidationErrors;
  onChange: (next: EducationItem[]) => void;
}) {
  const update = (index: number, patch: Partial<EducationItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy-900">
            School / Intermediate / Diploma Education
          </h3>
          <p className="text-xs text-slate-500">
            Optional — add Class 12 / Diploma / Class 10 or additional degrees.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, createEmptyEducation()])}
        >
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyListState
          title="No additional education added"
          description="Include Intermediate/Diploma or School details if relevant for campus drives."
          actionLabel="Add School or Diploma"
          onAdd={() => onChange([...items, createEmptyEducation()])}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Education #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  aria-label={`Delete additional education ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Level" htmlFor={`edu-level-${idx}`}>
                  <SelectInput
                    id={`edu-level-${idx}`}
                    value={item.level}
                    onChange={(e) =>
                      update(idx, { level: e.target.value as EducationItem["level"] })
                    }
                  >
                    <option value="intermediate">Intermediate / Class 12</option>
                    <option value="diploma">Diploma</option>
                    <option value="school">School / Class 10</option>
                    <option value="college">Additional Degree</option>
                  </SelectInput>
                </Field>
                <Field
                  label="Institution / School"
                  htmlFor={`edu-inst-${idx}`}
                  required
                  error={errors[`additionalEducation.${idx}.institution`]}
                >
                  <TextInput
                    id={`edu-inst-${idx}`}
                    value={item.institution}
                    error={Boolean(errors[`additionalEducation.${idx}.institution`])}
                    placeholder="e.g., Delhi Public School"
                    onChange={(e) => update(idx, { institution: e.target.value })}
                  />
                </Field>
                <Field
                  label="Qualification / Board"
                  htmlFor={`edu-deg-${idx}`}
                  required
                  error={errors[`additionalEducation.${idx}.degree`]}
                >
                  <TextInput
                    id={`edu-deg-${idx}`}
                    value={item.degree}
                    error={Boolean(errors[`additionalEducation.${idx}.degree`])}
                    placeholder="e.g., CBSE Class XII"
                    onChange={(e) => update(idx, { degree: e.target.value })}
                  />
                </Field>
                <Field label="Stream / Branch" htmlFor={`edu-branch-${idx}`} optional>
                  <TextInput
                    id={`edu-branch-${idx}`}
                    value={item.branch}
                    placeholder="e.g., MPC / Science"
                    onChange={(e) => update(idx, { branch: e.target.value })}
                  />
                </Field>
                <Field
                  label="Start Year"
                  htmlFor={`edu-sy-${idx}`}
                  optional
                  error={errors[`additionalEducation.${idx}.startYear`]}
                >
                  <TextInput
                    id={`edu-sy-${idx}`}
                    inputMode="numeric"
                    maxLength={4}
                    value={item.startYear}
                    error={Boolean(errors[`additionalEducation.${idx}.startYear`])}
                    placeholder="e.g., 2020"
                    onChange={(e) => update(idx, { startYear: e.target.value })}
                  />
                </Field>
                <Field
                  label="Completion Year"
                  htmlFor={`edu-ey-${idx}`}
                  optional
                  error={errors[`additionalEducation.${idx}.endYear`]}
                >
                  <TextInput
                    id={`edu-ey-${idx}`}
                    inputMode="numeric"
                    maxLength={4}
                    value={item.endYear}
                    error={Boolean(errors[`additionalEducation.${idx}.endYear`])}
                    placeholder="e.g., 2022"
                    onChange={(e) => update(idx, { endYear: e.target.value })}
                  />
                </Field>
                <Field label="Percentage / CGPA" htmlFor={`edu-score-${idx}`} optional>
                  <TextInput
                    id={`edu-score-${idx}`}
                    value={item.score}
                    placeholder="e.g., 91.4%"
                    onChange={(e) => update(idx, { score: e.target.value })}
                  />
                </Field>
                <Field label="Location" htmlFor={`edu-loc-${idx}`} optional>
                  <TextInput
                    id={`edu-loc-${idx}`}
                    value={item.location}
                    placeholder="e.g., Hyderabad, TS"
                    onChange={(e) => update(idx, { location: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProjectsEditor({
  items,
  isFresher,
  errors,
  onChange,
}: {
  items: ProjectItem[];
  isFresher: boolean;
  errors: ResumeValidationErrors;
  onChange: (next: ProjectItem[]) => void;
}) {
  const update = (index: number, patch: Partial<ProjectItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy-900">
            Projects {isFresher && <span className="text-red-600">*</span>}
          </h3>
          <p className="text-xs text-slate-500">
            {isFresher
              ? "At least one genuine project is required for fresher resumes."
              : "Add your strongest academic, personal, or open-source projects."}
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onChange([...items, createEmptyProject()])}
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {errors.projects && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
        >
          {errors.projects}
        </p>
      )}

      {items.length === 0 ? (
        <EmptyListState
          title="No projects added yet"
          description="List real projects you built yourself. Write one bullet point per line explaining what you built and the technologies used."
          actionLabel="Add Your First Project"
          onAdd={() => onChange([...items, createEmptyProject()])}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Project #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  aria-label={`Delete project ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Project Title"
                  htmlFor={`proj-title-${idx}`}
                  required
                  error={errors[`projects.${idx}.title`]}
                >
                  <TextInput
                    id={`proj-title-${idx}`}
                    value={item.title}
                    error={Boolean(errors[`projects.${idx}.title`])}
                    placeholder="e.g., Campus Placement Tracker"
                    onChange={(e) => update(idx, { title: e.target.value })}
                  />
                </Field>
                <Field
                  label="Tech Stack"
                  htmlFor={`proj-tech-${idx}`}
                  optional
                  hint="Comma-separated technologies you genuinely used."
                >
                  <TextInput
                    id={`proj-tech-${idx}`}
                    value={item.techStack}
                    placeholder="e.g., React, Node.js, PostgreSQL"
                    onChange={(e) => update(idx, { techStack: e.target.value })}
                  />
                </Field>
                <Field label="Start Date" htmlFor={`proj-sd-${idx}`} optional>
                  <TextInput
                    id={`proj-sd-${idx}`}
                    value={item.startDate}
                    placeholder="e.g., Jan 2025"
                    onChange={(e) => update(idx, { startDate: e.target.value })}
                  />
                </Field>
                <Field label="End Date" htmlFor={`proj-ed-${idx}`} optional>
                  <TextInput
                    id={`proj-ed-${idx}`}
                    value={item.endDate}
                    placeholder="e.g., Apr 2025"
                    onChange={(e) => update(idx, { endDate: e.target.value })}
                  />
                </Field>
                <Field
                  label="GitHub / Repository URL"
                  htmlFor={`proj-repo-${idx}`}
                  optional
                  error={errors[`projects.${idx}.repoUrl`]}
                >
                  <TextInput
                    id={`proj-repo-${idx}`}
                    type="url"
                    value={item.repoUrl}
                    error={Boolean(errors[`projects.${idx}.repoUrl`])}
                    placeholder="https://github.com/username/project"
                    onChange={(e) => update(idx, { repoUrl: e.target.value })}
                  />
                </Field>
                <Field
                  label="Live Demo URL"
                  htmlFor={`proj-live-${idx}`}
                  optional
                  error={errors[`projects.${idx}.liveUrl`]}
                >
                  <TextInput
                    id={`proj-live-${idx}`}
                    type="url"
                    value={item.liveUrl}
                    error={Boolean(errors[`projects.${idx}.liveUrl`])}
                    placeholder="https://your-project-demo.com"
                    onChange={(e) => update(idx, { liveUrl: e.target.value })}
                  />
                </Field>
              </div>
              <Field
                label="Description & Outcomes (one bullet per line)"
                htmlFor={`proj-desc-${idx}`}
                required
                error={errors[`projects.${idx}.description`]}
                hint="Start each line with an action verb (Built, Implemented, Reduced, Designed)."
              >
                <TextArea
                  id={`proj-desc-${idx}`}
                  rows={4}
                  value={item.description}
                  error={Boolean(errors[`projects.${idx}.description`])}
                  placeholder={"Built a REST API to manage student applications and status updates.\nAdded input validation and role-based access control for coordinators."}
                  onChange={(e) => update(idx, { description: e.target.value })}
                />
              </Field>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ExperienceEditor({
  items,
  errors,
  onChange,
}: {
  items: ExperienceItem[];
  errors: ResumeValidationErrors;
  onChange: (next: ExperienceItem[]) => void;
}) {
  const update = (index: number, patch: Partial<ExperienceItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-navy-900">
            Internships & Employment Experience
          </h3>
          <p className="text-xs text-slate-500">
            Optional for freshers. Order most recent experience first.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange([...items, createEmptyExperience("internship")])}
          >
            <Plus className="h-4 w-4" />
            Internship
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange([...items, createEmptyExperience("employment")])}
          >
            <Plus className="h-4 w-4" />
            Job
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyListState
          title="No internships or jobs added"
          description="Skip this section if you do not have prior internship or employment experience."
          actionLabel="Add Internship"
          onAdd={() => onChange([...items, createEmptyExperience("internship")])}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {item.kind === "internship" ? "Internship" : "Employment"} #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  aria-label={`Delete experience ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Type" htmlFor={`exp-kind-${idx}`}>
                  <SelectInput
                    id={`exp-kind-${idx}`}
                    value={item.kind}
                    onChange={(e) =>
                      update(idx, {
                        kind: e.target.value as ExperienceItem["kind"],
                      })
                    }
                  >
                    <option value="internship">Internship</option>
                    <option value="employment">Full-Time / Part-Time Job</option>
                  </SelectInput>
                </Field>
                <Field
                  label="Role / Title"
                  htmlFor={`exp-role-${idx}`}
                  required
                  error={errors[`experiences.${idx}.role`]}
                >
                  <TextInput
                    id={`exp-role-${idx}`}
                    value={item.role}
                    error={Boolean(errors[`experiences.${idx}.role`])}
                    placeholder="e.g., Software Development Intern"
                    onChange={(e) => update(idx, { role: e.target.value })}
                  />
                </Field>
                <Field
                  label="Company / Organization"
                  htmlFor={`exp-comp-${idx}`}
                  required
                  error={errors[`experiences.${idx}.company`]}
                >
                  <TextInput
                    id={`exp-comp-${idx}`}
                    value={item.company}
                    error={Boolean(errors[`experiences.${idx}.company`])}
                    placeholder="e.g., Company Name"
                    onChange={(e) => update(idx, { company: e.target.value })}
                  />
                </Field>
                <Field label="Location / Mode" htmlFor={`exp-loc-${idx}`} optional>
                  <TextInput
                    id={`exp-loc-${idx}`}
                    value={item.location}
                    placeholder="e.g., Bengaluru / Remote"
                    onChange={(e) => update(idx, { location: e.target.value })}
                  />
                </Field>
                <Field
                  label="Start Date"
                  htmlFor={`exp-sd-${idx}`}
                  required
                  error={errors[`experiences.${idx}.startDate`]}
                >
                  <TextInput
                    id={`exp-sd-${idx}`}
                    value={item.startDate}
                    error={Boolean(errors[`experiences.${idx}.startDate`])}
                    placeholder="e.g., May 2025"
                    onChange={(e) => update(idx, { startDate: e.target.value })}
                  />
                </Field>
                <Field label="End Date" htmlFor={`exp-ed-${idx}`} optional>
                  <TextInput
                    id={`exp-ed-${idx}`}
                    disabled={item.current}
                    value={item.current ? "Present" : item.endDate}
                    placeholder="e.g., Jul 2025"
                    onChange={(e) => update(idx, { endDate: e.target.value })}
                  />
                  <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={item.current}
                      onChange={(e) =>
                        update(idx, {
                          current: e.target.checked,
                          endDate: e.target.checked ? "Present" : "",
                        })
                      }
                      className="rounded border-slate-300 text-electric-600"
                    />
                    Currently working here
                  </label>
                </Field>
              </div>
              <Field
                label="Responsibilities & Contributions (one bullet per line)"
                htmlFor={`exp-bullets-${idx}`}
                required
                error={errors[`experiences.${idx}.bullets`]}
              >
                <TextArea
                  id={`exp-bullets-${idx}`}
                  rows={4}
                  value={item.bullets}
                  error={Boolean(errors[`experiences.${idx}.bullets`])}
                  placeholder={"Developed reusable UI components and fixed responsive bugs.\nCollaborated with backend team to integrate REST endpoints."}
                  onChange={(e) => update(idx, { bullets: e.target.value })}
                />
              </Field>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CertificatesEditor({
  items,
  errors,
  onChange,
}: {
  items: CertificateItem[];
  errors: ResumeValidationErrors;
  onChange: (next: CertificateItem[]) => void;
}) {
  const update = (index: number, patch: Partial<CertificateItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy-900">Certifications</h3>
          <p className="text-xs text-slate-500">
            Include only genuine certificates you have completed.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, createEmptyCertificate()])}
        >
          <Plus className="h-4 w-4" />
          Add Certificate
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyListState
          title="No certifications added"
          description="Optional — add relevant verified courses, cloud certifications, or NPTEL completions."
          actionLabel="Add Certificate"
          onAdd={() => onChange([...items, createEmptyCertificate()])}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Certificate #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  aria-label={`Delete certificate ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  label="Certificate Name"
                  htmlFor={`cert-name-${idx}`}
                  required
                  error={errors[`certificates.${idx}.name`]}
                >
                  <TextInput
                    id={`cert-name-${idx}`}
                    value={item.name}
                    error={Boolean(errors[`certificates.${idx}.name`])}
                    placeholder="e.g., AWS Cloud Practitioner"
                    onChange={(e) => update(idx, { name: e.target.value })}
                  />
                </Field>
                <Field label="Issuing Organization" htmlFor={`cert-issuer-${idx}`} optional>
                  <TextInput
                    id={`cert-issuer-${idx}`}
                    value={item.issuer}
                    placeholder="e.g., Amazon Web Services / Coursera"
                    onChange={(e) => update(idx, { issuer: e.target.value })}
                  />
                </Field>
                <Field label="Completion Date" htmlFor={`cert-date-${idx}`} optional>
                  <TextInput
                    id={`cert-date-${idx}`}
                    value={item.date}
                    placeholder="e.g., Mar 2025"
                    onChange={(e) => update(idx, { date: e.target.value })}
                  />
                </Field>
                <Field
                  label="Credential URL"
                  htmlFor={`cert-url-${idx}`}
                  optional
                  error={errors[`certificates.${idx}.credentialUrl`]}
                >
                  <TextInput
                    id={`cert-url-${idx}`}
                    type="url"
                    value={item.credentialUrl}
                    error={Boolean(errors[`certificates.${idx}.credentialUrl`])}
                    placeholder="https://..."
                    onChange={(e) => update(idx, { credentialUrl: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AchievementsEditor({
  items,
  errors,
  onChange,
}: {
  items: AchievementItem[];
  errors: ResumeValidationErrors;
  onChange: (next: AchievementItem[]) => void;
}) {
  const update = (index: number, patch: Partial<AchievementItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy-900">Achievements & Awards</h3>
          <p className="text-xs text-slate-500">
            Academic ranks, coding milestones, scholarships, or competition results.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, createEmptyAchievement()])}
        >
          <Plus className="h-4 w-4" />
          Add Achievement
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyListState
          title="No achievements added"
          description="Add verifiable awards, ranks, or recognitions if you have them."
          actionLabel="Add Achievement"
          onAdd={() => onChange([...items, createEmptyAchievement()])}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Achievement #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  aria-label={`Delete achievement ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field
                  label="Achievement Title"
                  htmlFor={`ach-title-${idx}`}
                  required
                  error={errors[`achievements.${idx}.title`]}
                  className="sm:col-span-2"
                >
                  <TextInput
                    id={`ach-title-${idx}`}
                    value={item.title}
                    error={Boolean(errors[`achievements.${idx}.title`])}
                    placeholder="e.g., Smart India Hackathon Finalist"
                    onChange={(e) => update(idx, { title: e.target.value })}
                  />
                </Field>
                <Field
                  label="Year"
                  htmlFor={`ach-year-${idx}`}
                  optional
                  error={errors[`achievements.${idx}.year`]}
                >
                  <TextInput
                    id={`ach-year-${idx}`}
                    inputMode="numeric"
                    maxLength={4}
                    value={item.year}
                    error={Boolean(errors[`achievements.${idx}.year`])}
                    placeholder="e.g., 2025"
                    onChange={(e) => update(idx, { year: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Brief Details" htmlFor={`ach-det-${idx}`} optional>
                <TextArea
                  id={`ach-det-${idx}`}
                  rows={2}
                  value={item.details}
                  placeholder="Optional concise context or measurable result."
                  onChange={(e) => update(idx, { details: e.target.value })}
                />
              </Field>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CodingProfilesEditor({
  items,
  errors,
  onChange,
}: {
  items: CodingProfileItem[];
  errors: ResumeValidationErrors;
  onChange: (next: CodingProfileItem[]) => void;
}) {
  const update = (index: number, patch: Partial<CodingProfileItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy-900">Coding Profiles</h3>
          <p className="text-xs text-slate-500">
            LeetCode, HackerRank, CodeChef, Codeforces, Kaggle, etc.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, createEmptyCodingProfile()])}
        >
          <Plus className="h-4 w-4" />
          Add Profile
        </Button>
      </div>

      {items.map((item, idx) => (
        <div
          key={item.id}
          className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Profile #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => remove(idx)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
              aria-label={`Delete coding profile ${idx + 1}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field
              label="Platform"
              htmlFor={`cp-plat-${idx}`}
              required
              error={errors[`codingProfiles.${idx}.platform`]}
            >
              <TextInput
                id={`cp-plat-${idx}`}
                value={item.platform}
                error={Boolean(errors[`codingProfiles.${idx}.platform`])}
                placeholder="e.g., LeetCode"
                onChange={(e) => update(idx, { platform: e.target.value })}
              />
            </Field>
            <Field
              label="Username / Handle"
              htmlFor={`cp-handle-${idx}`}
              required
              error={errors[`codingProfiles.${idx}.handle`]}
            >
              <TextInput
                id={`cp-handle-${idx}`}
                value={item.handle}
                error={Boolean(errors[`codingProfiles.${idx}.handle`])}
                placeholder="e.g., your_handle"
                onChange={(e) => update(idx, { handle: e.target.value })}
              />
            </Field>
            <Field
              label="Profile URL"
              htmlFor={`cp-url-${idx}`}
              optional
              error={errors[`codingProfiles.${idx}.url`]}
            >
              <TextInput
                id={`cp-url-${idx}`}
                type="url"
                value={item.url}
                error={Boolean(errors[`codingProfiles.${idx}.url`])}
                placeholder="https://leetcode.com/..."
                onChange={(e) => update(idx, { url: e.target.value })}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}
