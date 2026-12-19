import type { ResumeData } from "@/types/resume";

export interface NormalizedResumeEntry {
  heading: string;
  subheading?: string;
  dateRange?: string;
  meta?: string;
  bullets: string[];
  links?: Array<{ label: string; url: string }>;
}

export interface NormalizedSkillLine {
  label: string;
  value: string;
}

export interface NormalizedResumeSection {
  key: string;
  title: string;
  paragraphs?: string[];
  skillLines?: NormalizedSkillLine[];
  entries?: NormalizedResumeEntry[];
}

export interface NormalizedResume {
  name: string;
  targetRole: string;
  contactLine: string;
  linksLine: string;
  linkItems: Array<{ label: string; url: string }>;
  sections: NormalizedResumeSection[];
}

export function splitLinesToBullets(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function cleanUrlDisplay(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");
}

function joinNonEmpty(parts: Array<string | undefined | null>, sep = " | "): string {
  return parts.map((p) => (p ?? "").trim()).filter(Boolean).join(sep);
}

export function normalizeResume(data: ResumeData): NormalizedResume {
  const contactLine = joinNonEmpty([
    data.email,
    data.phone,
    data.cityState,
  ]);

  const linkItems: Array<{ label: string; url: string }> = [];
  if (data.linkedinUrl.trim()) {
    linkItems.push({ label: `LinkedIn: ${cleanUrlDisplay(data.linkedinUrl)}`, url: data.linkedinUrl.trim() });
  }
  if (data.githubUrl.trim()) {
    linkItems.push({ label: `GitHub: ${cleanUrlDisplay(data.githubUrl)}`, url: data.githubUrl.trim() });
  }
  if (data.portfolioUrl.trim()) {
    linkItems.push({ label: `Portfolio: ${cleanUrlDisplay(data.portfolioUrl)}`, url: data.portfolioUrl.trim() });
  }
  const linksLine = linkItems.map((l) => l.label).join(" | ");

  const sections: NormalizedResumeSection[] = [];

  // 1. Career Summary
  if (data.summary.trim()) {
    sections.push({
      key: "summary",
      title: "Career Summary",
      paragraphs: [data.summary.trim()],
    });
  }

  // 2. Education
  const educationEntries: NormalizedResumeEntry[] = [];
  if (data.college.trim() || data.degree.trim() || data.branch.trim()) {
    const degreeBranch = joinNonEmpty([data.degree, data.branch], " in ");
    const dateRange =
      data.startYear.trim() || data.graduationYear.trim()
        ? joinNonEmpty([data.startYear, data.graduationYear], " – ")
        : "";
    educationEntries.push({
      heading: data.college.trim() || "College / University",
      subheading: degreeBranch,
      dateRange,
      meta: data.cgpa.trim() ? `CGPA / Percentage: ${data.cgpa.trim()}` : undefined,
      bullets: [],
    });
  }
  for (const edu of data.additionalEducation) {
    if (!edu.institution.trim() && !edu.degree.trim()) continue;
    const sub = joinNonEmpty([edu.degree, edu.branch], " — ");
    const dateRange = joinNonEmpty([edu.startYear, edu.endYear], " – ");
    const metaParts = joinNonEmpty([
      edu.score.trim() ? `Score: ${edu.score.trim()}` : "",
      edu.location.trim(),
    ], " · ");
    educationEntries.push({
      heading: edu.institution.trim(),
      subheading: sub || undefined,
      dateRange: dateRange || undefined,
      meta: metaParts || undefined,
      bullets: [],
    });
  }
  if (educationEntries.length > 0) {
    sections.push({
      key: "education",
      title: "Education",
      entries: educationEntries,
    });
  }

  // 3. Technical Skills
  const skillLines: NormalizedSkillLine[] = [];
  if (data.programmingLanguages.trim()) {
    skillLines.push({ label: "Programming Languages", value: data.programmingLanguages.trim() });
  }
  if (data.frameworksLibraries.trim()) {
    skillLines.push({ label: "Frameworks & Libraries", value: data.frameworksLibraries.trim() });
  }
  if (data.databases.trim()) {
    skillLines.push({ label: "Databases", value: data.databases.trim() });
  }
  if (data.developerTools.trim()) {
    skillLines.push({ label: "Developer Tools", value: data.developerTools.trim() });
  }
  if (data.aiMlTools.trim()) {
    skillLines.push({ label: "AI / ML Tools", value: data.aiMlTools.trim() });
  }
  if (data.otherSkills.trim()) {
    skillLines.push({ label: "Other Skills", value: data.otherSkills.trim() });
  }
  if (skillLines.length > 0) {
    sections.push({
      key: "skills",
      title: "Technical Skills",
      skillLines,
    });
  }

  // 4. Experience (Internships & Employment) — place before projects for experienced candidates
  const experienceEntries: NormalizedResumeEntry[] = data.experiences
    .filter((e) => e.role.trim() || e.company.trim())
    .map((exp) => {
      const endText = exp.current ? "Present" : exp.endDate.trim();
      const dateRange = joinNonEmpty([exp.startDate, endText], " – ");
      const subParts = joinNonEmpty([
        exp.company,
        exp.location,
        exp.kind === "internship" ? "Internship" : "",
      ], " · ");
      return {
        heading: exp.role.trim() || exp.company.trim(),
        subheading: subParts || undefined,
        dateRange: dateRange || undefined,
        bullets: splitLinesToBullets(exp.bullets),
      };
    });

  // 5. Projects
  const projectEntries: NormalizedResumeEntry[] = data.projects
    .filter((p) => p.title.trim() || p.description.trim())
    .map((proj) => {
      const dateRange = joinNonEmpty([proj.startDate, proj.endDate], " – ");
      const links: Array<{ label: string; url: string }> = [];
      if (proj.liveUrl.trim()) {
        links.push({ label: `Live: ${cleanUrlDisplay(proj.liveUrl)}`, url: proj.liveUrl.trim() });
      }
      if (proj.repoUrl.trim()) {
        links.push({ label: `Code: ${cleanUrlDisplay(proj.repoUrl)}`, url: proj.repoUrl.trim() });
      }
      return {
        heading: proj.title.trim() || "Project",
        subheading: proj.techStack.trim() ? `Tech: ${proj.techStack.trim()}` : undefined,
        dateRange: dateRange || undefined,
        bullets: splitLinesToBullets(proj.description),
        links: links.length > 0 ? links : undefined,
      };
    });

  if (data.experienceLevel === "experienced") {
    if (experienceEntries.length > 0) {
      sections.push({ key: "experience", title: "Work Experience & Internships", entries: experienceEntries });
    }
    if (projectEntries.length > 0) {
      sections.push({ key: "projects", title: "Projects", entries: projectEntries });
    }
  } else {
    if (projectEntries.length > 0) {
      sections.push({ key: "projects", title: "Projects", entries: projectEntries });
    }
    if (experienceEntries.length > 0) {
      sections.push({ key: "experience", title: "Internships & Experience", entries: experienceEntries });
    }
  }

  // 6. Certifications
  const certEntries: NormalizedResumeEntry[] = data.certificates
    .filter((c) => c.name.trim())
    .map((cert) => ({
      heading: cert.name.trim(),
      subheading: cert.issuer.trim() || undefined,
      dateRange: cert.date.trim() || undefined,
      bullets: [],
      links: cert.credentialUrl.trim()
        ? [{ label: `Credential: ${cleanUrlDisplay(cert.credentialUrl)}`, url: cert.credentialUrl.trim() }]
        : undefined,
    }));
  if (certEntries.length > 0) {
    sections.push({
      key: "certificates",
      title: "Certifications",
      entries: certEntries,
    });
  }

  // 7. Achievements
  const achievementEntries: NormalizedResumeEntry[] = data.achievements
    .filter((a) => a.title.trim())
    .map((ach) => ({
      heading: ach.title.trim(),
      dateRange: ach.year.trim() || undefined,
      bullets: ach.details.trim() ? splitLinesToBullets(ach.details) : [],
    }));
  if (achievementEntries.length > 0) {
    sections.push({
      key: "achievements",
      title: "Achievements",
      entries: achievementEntries,
    });
  }

  // 8. Coding Profiles
  const profileLines = data.codingProfiles
    .filter((cp) => cp.platform.trim() && (cp.handle.trim() || cp.url.trim()))
    .map((cp) => ({
      label: cp.platform.trim(),
      value: cp.url.trim()
        ? `${cp.handle.trim() ? `${cp.handle.trim()} — ` : ""}${cleanUrlDisplay(cp.url)}`
        : cp.handle.trim(),
    }));
  if (profileLines.length > 0) {
    sections.push({
      key: "coding-profiles",
      title: "Coding Profiles",
      skillLines: profileLines,
    });
  }

  // 9. Hackathons, Workshops, Leadership, Languages, Extracurricular
  const hackathonBullets = splitLinesToBullets(data.hackathons);
  if (hackathonBullets.length > 0) {
    sections.push({
      key: "hackathons",
      title: "Hackathons",
      entries: [{ heading: "", bullets: hackathonBullets }],
    });
  }
  const workshopBullets = splitLinesToBullets(data.workshops);
  if (workshopBullets.length > 0) {
    sections.push({
      key: "workshops",
      title: "Workshops & Training",
      entries: [{ heading: "", bullets: workshopBullets }],
    });
  }
  const leadershipBullets = splitLinesToBullets(data.leadership);
  if (leadershipBullets.length > 0) {
    sections.push({
      key: "leadership",
      title: "Leadership & Positions of Responsibility",
      entries: [{ heading: "", bullets: leadershipBullets }],
    });
  }
  if (data.languages.trim()) {
    sections.push({
      key: "languages",
      title: "Languages",
      paragraphs: [data.languages.trim()],
    });
  }
  const extraBullets = splitLinesToBullets(data.extracurricular);
  if (extraBullets.length > 0) {
    sections.push({
      key: "extracurricular",
      title: "Extracurricular Activities",
      entries: [{ heading: "", bullets: extraBullets }],
    });
  }

  return {
    name: data.fullName.trim(),
    targetRole: data.targetRole.trim(),
    contactLine,
    linksLine,
    linkItems,
    sections,
  };
}
