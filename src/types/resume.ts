import type { ResumeTemplateId } from "@/types";

export type ExperienceLevel = "fresher" | "experienced";

export type EducationLevel = "college" | "intermediate" | "diploma" | "school";

export interface EducationItem {
  id: string;
  level: EducationLevel;
  institution: string;
  degree: string;
  branch: string;
  startYear: string;
  endYear: string;
  score: string;
  location: string;
}

export interface ExperienceItem {
  id: string;
  kind: "internship" | "employment";
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  techStack: string;
  liveUrl: string;
  repoUrl: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  details: string;
  year: string;
}

export interface CodingProfileItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface ResumeData {
  // Mandatory basics
  fullName: string;
  email: string;
  phone: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;

  // Optional basics & links
  cityState: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  summary: string;

  // Primary college/university education (mandatory)
  college: string;
  degree: string;
  branch: string;
  startYear: string;
  graduationYear: string;
  cgpa: string;

  // Additional repeatable education (school / intermediate / diploma / extra degrees)
  additionalEducation: EducationItem[];

  // Skills (programmingLanguages mandatory)
  programmingLanguages: string;
  frameworksLibraries: string;
  databases: string;
  developerTools: string;
  aiMlTools: string;
  otherSkills: string;

  // Repeatable core sections
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  certificates: CertificateItem[];
  achievements: AchievementItem[];

  // Optional extra sections
  codingProfiles: CodingProfileItem[];
  hackathons: string;
  workshops: string;
  leadership: string;
  languages: string;
  extracurricular: string;
}

export interface ResumeDraftState {
  version: 1;
  workspaceId: string;
  selectedTemplate: ResumeTemplateId;
  activeStep: number;
  updatedAt: string;
  data: ResumeData;
}

export type ResumeValidationErrors = Record<string, string>;

export interface ResumeBuilderSectionSpec {
  id: string;
  label: string;
  shortLabel: string;
  required: boolean;
}
