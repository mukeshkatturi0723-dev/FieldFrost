import { sanitizeExtractedText } from "@/lib/documents/extract-text";

export interface SectionAssessment {
  name: string;
  present: boolean;
  score: number;
  maxScore: number;
  note: string;
}

export interface ResumeAnalysisReport {
  overallScore: number;
  scoreExplanation: string;
  wordCount: number;
  analysisMode: "deterministic" | "ai_enhanced";
  sections: SectionAssessment[];
  strengths: string[];
  weaknesses: string[];
  missingInfo: string[];
  weakBullets: string[];
  grammarCues: string[];
  recommendations: string[];
  contactChecks: {
    hasEmail: boolean;
    hasPhone: boolean;
    hasLinkedIn: boolean;
    hasGitHub: boolean;
    hasPortfolio: boolean;
  };
  atsReadabilityNote: string;
}

export interface OptimizationSuggestionDraft {
  id: string;
  category: "summary" | "project" | "experience" | "keyword" | "formatting" | "bullet";
  sectionLabel: string;
  originalText: string;
  suggestedText: string;
  rationale: string;
  decision: "pending" | "accepted" | "rejected";
}

export interface JobComparisonReport {
  matchEstimatePercent: number;
  matchFormulaNote: string;
  matchingSkills: string[];
  missingSkills: string[];
  relevantKeywords: string[];
  eligibilityConcerns: string[];
  projectRelevanceNote: string;
  weakBullets: string[];
  suggestions: OptimizationSuggestionDraft[];
}

const KNOWN_SKILLS = [
  "python", "java", "javascript", "typescript", "c++", "c#", "c", "go", "rust", "kotlin", "swift", "php", "sql",
  "react", "next.js", "nextjs", "angular", "vue", "node.js", "nodejs", "express", "fastapi", "django", "flask", "spring boot",
  "html", "css", "tailwind", "bootstrap",
  "postgresql", "postgres", "mysql", "mongodb", "redis", "sqlite", "firebase", "supabase",
  "git", "github", "docker", "kubernetes", "linux", "aws", "azure", "gcp", "cloudflare", "ci/cd", "postman",
  "rest api", "graphql", "microservices", "websockets",
  "machine learning", "deep learning", "nlp", "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy", "langchain", "rag", "genai", "llm",
  "power bi", "tableau", "excel", "data structures", "algorithms", "oop", "dbms", "operating systems", "system design",
  "testing", "jest", "playwright", "cypress", "selenium", "cybersecurity", "agile", "scrum", "figma",
];

const WEAK_STARTERS = [
  "worked on",
  "responsible for",
  "helped with",
  "did ",
  "made ",
  "involved in",
  "assisted in",
  "tasked with",
  "learned ",
];

const COMMON_TYPOS: Array<{ wrong: RegExp; right: string }> = [
  { wrong: /\brecieve\b/i, right: "receive" },
  { wrong: /\bteh\b/i, right: "the" },
  { wrong: /\bseperate\b/i, right: "separate" },
  { wrong: /\boccured\b/i, right: "occurred" },
  { wrong: /\bmanagment\b/i, right: "management" },
  { wrong: /\bdevelped\b/i, right: "developed" },
  { wrong: /\bprogamming\b/i, right: "programming" },
  { wrong: /\bexperiance\b/i, right: "experience" },
  { wrong: /\benviroment\b/i, right: "environment" },
  { wrong: /\bimplementd\b/i, right: "implemented" },
  { wrong: /\bcommuniction\b/i, right: "communication" },
];

const ACTION_VERBS = [
  "built", "developed", "designed", "implemented", "created", "engineered",
  "optimized", "reduced", "improved", "automated", "deployed", "integrated",
  "analyzed", "led", "launched", "refactored", "migrated", "tested", "authored",
];

function extractMatchingDictionaryTerms(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const term of KNOWN_SKILLS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (regex.test(lower)) {
      found.push(term);
    }
  }
  return Array.from(new Set(found));
}

function findWeakBullets(text: string): string[] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const weak: string[] = [];
  for (const line of lines) {
    const clean = line.replace(/^[-•*]\s*/, "").trim();
    if (clean.length < 18 || clean.length > 260) continue;
    const lower = clean.toLowerCase();
    const startsWeak = WEAK_STARTERS.some((starter) => lower.startsWith(starter));
    if (startsWeak) {
      weak.push(clean);
      if (weak.length >= 6) break;
    }
  }
  return weak;
}

export function analyzeResumeText(rawText: string): ResumeAnalysisReport {
  const text = sanitizeExtractedText(rawText);
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s\-()]{8,16}\d)/.test(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);
  const hasGitHub = /github\.com/i.test(text);
  const hasPortfolio = /(portfolio|vercel\.app|netlify\.app|github\.io)/i.test(text);

  const hasEducation = /\b(education|university|college|b\.?tech|b\.?e\.?|bca|mca|b\.?sc|m\.?tech|cgpa|gpa|percentage)\b/i.test(text);
  const hasSkills = /\b(skills|programming languages|technologies|tech stack|tools)\b/i.test(text);
  const hasProjects = /\b(projects?|academic project|personal project)\b/i.test(text);
  const hasExperience = /\b(experience|internship|intern|employment|work history)\b/i.test(text);
  const hasSummary = /\b(summary|objective|profile|about me)\b/i.test(text);
  const hasCerts = /\b(certifications?|certificates?|achievements?|awards?|hackathons?)\b/i.test(text);

  const detectedSkills = extractMatchingDictionaryTerms(text);
  const weakBullets = findWeakBullets(text);
  const actionVerbCount = ACTION_VERBS.filter((v) => lower.includes(v)).length;
  const hasMetrics = /\b\d+\s*(%|x|ms|s|users|requests|projects|hours|days|teams?)\b/i.test(text);

  const grammarCues: string[] = [];
  for (const t of COMMON_TYPOS) {
    if (t.wrong.test(text)) {
      grammarCues.push(`Possible spelling typo detected — check spelling of "${t.right}".`);
    }
  }
  if (/\bI\s+(am|have|was|built|worked)\b/.test(text)) {
    grammarCues.push('Avoid first-person pronouns ("I", "my") in resume bullet points.');
  }

  // Transparent deterministic scoring (out of 100)
  const contactScore =
    (hasEmail ? 6 : 0) + (hasPhone ? 5 : 0) + (hasLinkedIn ? 3 : 0) + (hasGitHub ? 2 : 0);
  const eduScore = hasEducation ? 15 : 0;
  const skillsScore = hasSkills ? Math.min(15, 7 + detectedSkills.length) : Math.min(6, detectedSkills.length);
  const projectsScore = hasProjects ? 16 : 0;
  const impactScore =
    (actionVerbCount >= 3 ? 10 : actionVerbCount * 3) +
    (hasMetrics ? 5 : 0) +
    (weakBullets.length === 0 ? 5 : Math.max(0, 5 - weakBullets.length));
  const lengthScore =
    wordCount >= 220 && wordCount <= 850 ? 12 : wordCount >= 120 ? 8 : 3;
  const extrasScore = (hasSummary ? 3 : 0) + (hasExperience ? 3 : 0) + (hasCerts ? 2 : 0);

  const sections: SectionAssessment[] = [
    {
      name: "Contact & Public Links",
      present: hasEmail && hasPhone,
      score: contactScore,
      maxScore: 16,
      note:
        hasEmail && hasPhone
          ? hasLinkedIn
            ? "Email, phone, and LinkedIn detected."
            : "Email & phone detected; consider adding LinkedIn/GitHub."
          : "Missing email or mobile number.",
    },
    {
      name: "Education",
      present: hasEducation,
      score: eduScore,
      maxScore: 15,
      note: hasEducation
        ? "Education details detected."
        : "No clear Education section found.",
    },
    {
      name: "Skills Presentation",
      present: hasSkills,
      score: skillsScore,
      maxScore: 15,
      note: `${detectedSkills.length} recognized technical/domain term(s) found.`,
    },
    {
      name: "Projects",
      present: hasProjects,
      score: projectsScore,
      maxScore: 16,
      note: hasProjects
        ? "Projects section present."
        : "Add at least one genuine project (essential for freshers).",
    },
    {
      name: "Bullet Impact & Action Verbs",
      present: actionVerbCount > 0,
      score: impactScore,
      maxScore: 20,
      note: `${actionVerbCount} action verb(s) found; ${weakBullets.length} weak starter phrase(s) flagged.`,
    },
    {
      name: "Length & Readability",
      present: wordCount >= 120,
      score: lengthScore,
      maxScore: 12,
      note: `${wordCount} extracted words (typical fresher range: 250–650 words).`,
    },
    {
      name: "Summary, Experience & Credentials",
      present: hasSummary || hasExperience || hasCerts,
      score: extrasScore,
      maxScore: 6,
      note: "Bonus clarity for summary, internships, and verified certificates.",
    },
  ];

  const overallScore = Math.min(
    100,
    Math.round(sections.reduce((sum, s) => sum + s.score, 0))
  );

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const missingInfo: string[] = [];
  const recommendations: string[] = [];

  if (hasEmail && hasPhone) strengths.push("Complete primary contact information (email & mobile).");
  if (hasEducation) strengths.push("Standard Education section detected.");
  if (hasProjects) strengths.push("Projects section included.");
  if (actionVerbCount >= 3) strengths.push("Good use of action verbs across descriptions.");
  if (hasMetrics) strengths.push("Includes concrete numbers or measurable outcomes.");
  if (hasLinkedIn && hasGitHub) strengths.push("Includes both LinkedIn and GitHub links.");

  if (!hasEmail) missingInfo.push("Email address");
  if (!hasPhone) missingInfo.push("Mobile number");
  if (!hasLinkedIn) missingInfo.push("LinkedIn profile URL");
  if (!hasGitHub) missingInfo.push("GitHub profile URL (recommended for tech roles)");
  if (!hasEducation) missingInfo.push("Education section (degree, college, graduation year, CGPA)");
  if (!hasSkills) missingInfo.push("Dedicated Technical Skills section");
  if (!hasProjects) missingInfo.push("Projects section with at least 1 genuine project");
  if (!hasSummary) missingInfo.push("Optional concise 2-line Career Summary");

  if (weakBullets.length > 0) {
    weaknesses.push(
      `${weakBullets.length} bullet point(s) start with passive phrases like "Worked on" or "Responsible for".`
    );
    recommendations.push(
      "Rewrite passive bullets to start with a strong action verb (Built, Implemented, Reduced, Designed) followed by what you did."
    );
  }
  if (!hasMetrics) {
    weaknesses.push("Few or no measurable outcomes (percentages, time saved, test counts, users).");
    recommendations.push(
      "Add real, honest metrics only where you actually measured them (e.g., pages built, records processed, response time)."
    );
  }
  if (wordCount < 200) {
    weaknesses.push("Resume appears sparse — recruiters may lack enough context on your work.");
    recommendations.push("Expand your project descriptions to 2–3 clear bullet points explaining problem, tech used, and outcome.");
  }
  if (wordCount > 900) {
    weaknesses.push("Resume is quite long for an entry-level/fresher application.");
    recommendations.push("Trim repetitive wording so hiring teams can scan your strongest projects in one page.");
  }
  if (grammarCues.length > 0) {
    recommendations.push("Fix the flagged spelling/pronoun cues before applying.");
  }
  if (missingInfo.length > 0) {
    recommendations.push(`Add missing items if applicable: ${missingInfo.slice(0, 4).join(", ")}.`);
  }

  return {
    overallScore,
    scoreExplanation:
      "Estimated completeness & clarity score calculated transparently across Contact (16), Education (15), Skills (15), Projects (16), Bullet Impact (20), Length (12), and Extras (6). This is NOT an employer's actual ATS score.",
    wordCount,
    analysisMode: "deterministic",
    sections,
    strengths,
    weaknesses,
    missingInfo,
    weakBullets,
    grammarCues,
    recommendations,
    contactChecks: {
      hasEmail,
      hasPhone,
      hasLinkedIn,
      hasGitHub,
      hasPortfolio,
    },
    atsReadabilityNote:
      "Text was extracted successfully as selectable text. Avoid multi-column tables, icons, photos, and skill-rating bars to keep parsing reliable.",
  };
}

export function compareResumeWithJobDescription(
  resumeRawText: string,
  jdRawText: string
): JobComparisonReport {
  const resumeText = sanitizeExtractedText(resumeRawText);
  const jdText = sanitizeExtractedText(jdRawText);
  const resumeLower = resumeText.toLowerCase();

  const jdSkills = extractMatchingDictionaryTerms(jdText);
  const resumeSkills = extractMatchingDictionaryTerms(resumeText);

  const matchingSkills = jdSkills.filter((s) => resumeSkills.includes(s));
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s));

  // Extract additional capitalized/technical JD keywords not in dictionary
  const stopWords = new Set([
    "about", "above", "after", "again", "apply", "build", "candidate", "company",
    "degree", "design", "develop", "email", "engineer", "experience", "from",
    "good", "have", "india", "intern", "internship", "into", "jobs", "knowledge",
    "location", "must", "nice", "other", "preferred", "qualifications", "remote",
    "required", "requirements", "responsibilities", "role", "skills", "software",
    "strong", "team", "that", "their", "this", "understanding", "with", "work", "years",
  ]);
  const freq = new Map<string, number>();
  for (const token of jdText.toLowerCase().match(/[a-z][a-z0-9+#.]{2,20}/g) ?? []) {
    if (stopWords.has(token) || jdSkills.includes(token)) continue;
    freq.set(token, (freq.get(token) ?? 0) + 1);
  }
  const relevantKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  const eligibilityConcerns: string[] = [];
  const expMatch = jdText.match(/(\d+)\s*\+?\s*years?\s+of\s+(?:relevant\s+)?experience/i);
  if (expMatch && expMatch[1] && Number(expMatch[1]) >= 2) {
    eligibilityConcerns.push(
      `Job description mentions ${expMatch[1]}+ years of experience. Freshers should verify if entry-level applicants are eligible.`
    );
  }
  const batchMatch = jdText.match(/\b(202[3-9])\s*(?:batch|graduates?|passouts?)\b/i);
  if (batchMatch && batchMatch[1]) {
    eligibilityConcerns.push(
      `Job description references ${batchMatch[1]} graduation batch — confirm your graduation year matches.`
    );
  }
  if (/\b(relocat|on-?site|hybrid)\b/i.test(jdText)) {
    eligibilityConcerns.push(
      "Role mentions on-site, hybrid, or relocation requirements — check location compatibility."
    );
  }

  const weakBullets = findWeakBullets(resumeText);
  const hasProjects = /\bprojects?\b/i.test(resumeLower);
  const matchEstimatePercent =
    jdSkills.length > 0
      ? Math.round((matchingSkills.length / jdSkills.length) * 100)
      : 0;

  const suggestions: OptimizationSuggestionDraft[] = [];

  if (matchingSkills.length > 0) {
    suggestions.push({
      id: "sug_summary",
      category: "summary",
      sectionLabel: "Career Summary",
      originalText: "(Optional summary tailored to this role)",
      suggestedText: `Aspiring candidate with hands-on experience in ${matchingSkills
        .slice(0, 4)
        .join(", ")} seeking to contribute to the target role. Focused on writing clean, maintainable work grounded in completed projects.`,
      rationale:
        "Highlights only skills already verified in your resume that match the job description.",
      decision: "pending",
    });
  }

  weakBullets.slice(0, 3).forEach((bullet, idx) => {
    const cleaned = bullet
      .replace(/^(worked on|responsible for|helped with|assisted in|involved in)\s+/i, "")
      .trim();
    suggestions.push({
      id: `sug_bullet_${idx + 1}`,
      category: "bullet",
      sectionLabel: `Project / Experience Bullet #${idx + 1}`,
      originalText: bullet,
      suggestedText: `Developed ${cleaned}`,
      rationale:
        "Replaces a passive starter phrase with a clearer action verb. Edit to match the exact verb that reflects your genuine role.",
      decision: "pending",
    });
  });

  if (missingSkills.length > 0) {
    suggestions.push({
      id: "sug_missing_note",
      category: "keyword",
      sectionLabel: "Skill Gap Check (Manual Confirmation Required)",
      originalText: "Not found in uploaded resume text",
      suggestedText: `Consider learning or confirming genuine experience with: ${missingSkills
        .slice(0, 6)
        .join(", ")}. DO NOT add any skill you have not actually used.`,
      rationale:
        "CareerForge never inserts missing skills automatically. Accept only as a reminder or edit if you truly have that experience.",
      decision: "pending",
    });
  }

  return {
    matchEstimatePercent,
    matchFormulaNote:
      jdSkills.length > 0
        ? `Calculated as ${matchingSkills.length} matching recognized skill(s) ÷ ${jdSkills.length} recognized skill(s) found in the job description (${matchEstimatePercent}%). Not an employer ATS score.`
        : "No dictionary-recognized technical skills were found in the job description. Add a fuller JD for sharper skill matching.",
    matchingSkills,
    missingSkills,
    relevantKeywords,
    eligibilityConcerns,
    projectRelevanceNote: hasProjects
      ? "Projects section found. Move the project closest to the job's matching skills to the top."
      : "No Projects section detected. Add at least one relevant genuine project before applying.",
    weakBullets,
    suggestions,
  };
}
