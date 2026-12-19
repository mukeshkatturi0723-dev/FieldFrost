import type {
  AchievementItem,
  CertificateItem,
  CodingProfileItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeBuilderSectionSpec,
  ResumeData,
  ResumeDraftState,
} from "@/types/resume";

export const RESUME_DRAFT_STORAGE_KEY = "careerforge:resume-draft:v1";

export const BUILDER_SECTIONS: ResumeBuilderSectionSpec[] = [
  { id: "basics", label: "Personal & Links", shortLabel: "Basics", required: true },
  { id: "education", label: "Education", shortLabel: "Education", required: true },
  { id: "skills", label: "Technical Skills", shortLabel: "Skills", required: true },
  { id: "projects", label: "Projects", shortLabel: "Projects", required: true },
  { id: "experience", label: "Internships & Work", shortLabel: "Experience", required: false },
  { id: "credentials", label: "Certificates & Achievements", shortLabel: "Certs", required: false },
  { id: "extras", label: "Profiles & Activities", shortLabel: "Extras", required: false },
  { id: "preview", label: "Review & Download", shortLabel: "Export", required: false },
];

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyProject(): ProjectItem {
  return {
    id: createId("proj"),
    title: "",
    techStack: "",
    liveUrl: "",
    repoUrl: "",
    startDate: "",
    endDate: "",
    description: "",
  };
}

export function createEmptyEducation(): EducationItem {
  return {
    id: createId("edu"),
    level: "intermediate",
    institution: "",
    degree: "",
    branch: "",
    startYear: "",
    endYear: "",
    score: "",
    location: "",
  };
}

export function createEmptyExperience(
  kind: "internship" | "employment" = "internship"
): ExperienceItem {
  return {
    id: createId("exp"),
    kind,
    role: "",
    company: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    bullets: "",
  };
}

export function createEmptyCertificate(): CertificateItem {
  return {
    id: createId("cert"),
    name: "",
    issuer: "",
    date: "",
    credentialUrl: "",
  };
}

export function createEmptyAchievement(): AchievementItem {
  return {
    id: createId("ach"),
    title: "",
    details: "",
    year: "",
  };
}

export function createEmptyCodingProfile(): CodingProfileItem {
  return {
    id: createId("code"),
    platform: "",
    handle: "",
    url: "",
  };
}

export function createEmptyResumeData(): ResumeData {
  return {
    fullName: "",
    email: "",
    phone: "",
    targetRole: "",
    experienceLevel: "fresher",
    cityState: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    summary: "",
    college: "",
    degree: "",
    branch: "",
    startYear: "",
    graduationYear: "",
    cgpa: "",
    additionalEducation: [],
    programmingLanguages: "",
    frameworksLibraries: "",
    databases: "",
    developerTools: "",
    aiMlTools: "",
    otherSkills: "",
    projects: [],
    experiences: [],
    certificates: [],
    achievements: [],
    codingProfiles: [],
    hackathons: "",
    workshops: "",
    leadership: "",
    languages: "",
    extracurricular: "",
  };
}

export function createInitialDraft(): ResumeDraftState {
  return {
    version: 1,
    workspaceId: createId("ws"),
    selectedTemplate: "minimal",
    activeStep: 0,
    updatedAt: new Date().toISOString(),
    data: createEmptyResumeData(),
  };
}
