import { z } from "zod";
import type { ResumeData, ResumeValidationErrors } from "@/types/resume";

const SAFE_URL_MESSAGE = "Enter a valid URL starting with https:// or http://";

function isSafeHttpUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(300, "URL must be 300 characters or fewer")
  .refine(isSafeHttpUrl, { message: SAFE_URL_MESSAGE });

const yearSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^\d{4}$/, `${label} must be a 4-digit year (e.g., 2026)`)
    .refine(
      (val) => {
        const y = Number(val);
        return y >= 1980 && y <= 2035;
      },
      { message: `${label} must be between 1980 and 2035` }
    );

const optionalYearSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || (/^\d{4}$/.test(val) && Number(val) >= 1980 && Number(val) <= 2035), {
    message: "Enter a valid 4-digit year (1980–2035)",
  });

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required")
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13;
    },
    { message: "Enter a valid mobile number (10–13 digits)" }
  );

export const educationItemSchema = z.object({
  id: z.string(),
  level: z.enum(["college", "intermediate", "diploma", "school"]),
  institution: z.string().trim().min(2, "Institution name is required").max(160),
  degree: z.string().trim().min(1, "Qualification/board is required").max(120),
  branch: z.string().trim().max(120),
  startYear: optionalYearSchema,
  endYear: optionalYearSchema,
  score: z.string().trim().max(40),
  location: z.string().trim().max(100),
});

export const experienceItemSchema = z.object({
  id: z.string(),
  kind: z.enum(["internship", "employment"]),
  role: z.string().trim().min(2, "Role title is required").max(120),
  company: z.string().trim().min(2, "Company/organization name is required").max(140),
  location: z.string().trim().max(100),
  startDate: z.string().trim().min(2, "Start date is required").max(40),
  endDate: z.string().trim().max(40),
  current: z.boolean(),
  bullets: z.string().trim().min(10, "Add at least one concise responsibility or outcome").max(2500),
});

export const projectItemSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2, "Project title is required").max(140),
  techStack: z.string().trim().max(240),
  liveUrl: optionalUrlSchema,
  repoUrl: optionalUrlSchema,
  startDate: z.string().trim().max(40),
  endDate: z.string().trim().max(40),
  description: z.string().trim().min(15, "Describe what you built and your contribution").max(2500),
});

export const certificateItemSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2, "Certificate name is required").max(160),
  issuer: z.string().trim().max(140),
  date: z.string().trim().max(40),
  credentialUrl: optionalUrlSchema,
});

export const achievementItemSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2, "Achievement title is required").max(180),
  details: z.string().trim().max(600),
  year: optionalYearSchema,
});

export const codingProfileItemSchema = z.object({
  id: z.string(),
  platform: z.string().trim().min(2, "Platform name is required").max(60),
  handle: z.string().trim().min(1, "Username/handle is required").max(80),
  url: optionalUrlSchema,
});

export const resumeTemplateIdSchema = z.enum([
  "minimal",
  "modern",
  "professional",
  "compact",
  "elegant",
]);

export const resumeDataSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(160),
    phone: phoneSchema,
    targetRole: z.string().trim().min(2, "Target role is required").max(120),
    experienceLevel: z.enum(["fresher", "experienced"]),
    cityState: z.string().trim().max(120),
    linkedinUrl: optionalUrlSchema,
    githubUrl: optionalUrlSchema,
    portfolioUrl: optionalUrlSchema,
    summary: z.string().trim().max(1200),
    college: z.string().trim().min(2, "College/university name is required").max(180),
    degree: z.string().trim().min(2, "Degree is required").max(120),
    branch: z.string().trim().min(2, "Branch/specialization is required").max(120),
    startYear: yearSchema("Start year"),
    graduationYear: yearSchema("Expected graduation year"),
    cgpa: z
      .string()
      .trim()
      .min(1, "CGPA or percentage is required")
      .max(40)
      .refine(
        (val) => {
          const match = val.match(/(\d+(?:\.\d+)?)/);
          if (!match || !match[1]) return false;
          const n = Number(match[1]);
          return n > 0 && n <= 100;
        },
        { message: "Enter a valid CGPA (e.g., 8.4/10) or percentage (e.g., 82%)" }
      ),
    additionalEducation: z.array(educationItemSchema).max(10),
    programmingLanguages: z
      .string()
      .trim()
      .min(1, "Enter at least one programming language")
      .max(400),
    frameworksLibraries: z.string().trim().max(400),
    databases: z.string().trim().max(300),
    developerTools: z.string().trim().max(400),
    aiMlTools: z.string().trim().max(400),
    otherSkills: z.string().trim().max(500),
    projects: z.array(projectItemSchema).max(12),
    experiences: z.array(experienceItemSchema).max(12),
    certificates: z.array(certificateItemSchema).max(15),
    achievements: z.array(achievementItemSchema).max(15),
    codingProfiles: z.array(codingProfileItemSchema).max(10),
    hackathons: z.string().trim().max(1500),
    workshops: z.string().trim().max(1500),
    leadership: z.string().trim().max(1500),
    languages: z.string().trim().max(300),
    extracurricular: z.string().trim().max(1500),
  })
  .superRefine((data, ctx) => {
    const start = Number(data.startYear);
    const grad = Number(data.graduationYear);
    if (!Number.isNaN(start) && !Number.isNaN(grad) && grad < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["graduationYear"],
        message: "Graduation year cannot be earlier than start year",
      });
    }

    if (data.experienceLevel === "fresher") {
      const completeProjects = data.projects.filter(
        (p) => p.title.trim().length >= 2 && p.description.trim().length >= 15
      );
      if (completeProjects.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["projects"],
          message: "Fresher resumes require at least one genuine project with a title and description.",
        });
      }
    }
  });

export function validateResumeData(data: ResumeData): {
  valid: boolean;
  errors: ResumeValidationErrors;
} {
  const result = resumeDataSchema.safeParse(data);
  if (result.success) {
    return { valid: true, errors: {} };
  }

  const errors: ResumeValidationErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return { valid: false, errors };
}

export function getSectionFieldPrefix(sectionId: string): string[] {
  switch (sectionId) {
    case "basics":
      return [
        "fullName",
        "email",
        "phone",
        "targetRole",
        "experienceLevel",
        "cityState",
        "linkedinUrl",
        "githubUrl",
        "portfolioUrl",
        "summary",
      ];
    case "education":
      return [
        "college",
        "degree",
        "branch",
        "startYear",
        "graduationYear",
        "cgpa",
        "additionalEducation",
      ];
    case "skills":
      return [
        "programmingLanguages",
        "frameworksLibraries",
        "databases",
        "developerTools",
        "aiMlTools",
        "otherSkills",
      ];
    case "projects":
      return ["projects"];
    case "experience":
      return ["experiences"];
    case "credentials":
      return ["certificates", "achievements"];
    case "extras":
      return [
        "codingProfiles",
        "hackathons",
        "workshops",
        "leadership",
        "languages",
        "extracurricular",
      ];
    default:
      return [];
  }
}

export function countSectionErrors(
  errors: ResumeValidationErrors,
  sectionId: string
): number {
  const prefixes = getSectionFieldPrefix(sectionId);
  return Object.keys(errors).filter((key) =>
    prefixes.some((p) => key === p || key.startsWith(`${p}.`))
  ).length;
}
