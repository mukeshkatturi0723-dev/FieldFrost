import type { FaqItem, OpportunityCategory, ServicePlan } from "@/types";

export const BRAND = {
  name: "CareerForge",
  tagline: "Build • Optimize • Get Hired",
  supportEmail: "support@careerforge.in",
  heroHeadline: "Build Your Resume. Optimize for Every Opportunity.",
  heroDescription:
    "Create professional ATS-friendly resumes, improve your job applications and discover the latest internships and fresher jobs across India.",
} as const;

export const PRIMARY_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Resume Services", href: "/#services" },
  { label: "Jobs", href: "/jobs" },
] as const;

export const FOOTER_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
] as const;

export const HERO_TRUST_POINTS = [
  "5 ATS-friendly resume styles",
  "PDF + DOCX downloads",
  "Affordable, transparent pricing",
] as const;

export const SERVICE_PLANS: ServicePlan[] = [
  {
    id: "resume-builder",
    name: "Resume Builder",
    priceInr: 49,
    billingLabel: "one-time",
    badge: "Most Popular for Freshers",
    featured: true,
    summary:
      "Build a single-column, ATS-friendly resume workspace from scratch with free live previews before you pay.",
    features: [
      "Start editing without logging in",
      "5 classic ATS-friendly templates (Minimal, Modern, Professional, Compact, Elegant)",
      "Clean PDF (primary) and DOCX downloads without watermark",
      "Free template switching and edits for your purchased resume workspace",
      "Unlimited re-downloads and updated versions of that resume",
    ],
    ctaLabel: "Build My Resume — ₹49",
    ctaHref: "/resume-builder",
    footnote: "Covers one personal resume workspace. No recurring subscription.",
  },
  {
    id: "single-optimization",
    name: "Single Job Optimization",
    priceInr: 9,
    billingLabel: "per job",
    badge: "Pay As You Apply",
    summary:
      "Tailor your existing PDF/DOCX or saved CareerForge resume for one specific role and job description.",
    features: [
      "Upload PDF/DOCX or choose a saved CareerForge resume",
      "Paste job description, upload JD PDF, or share a public job URL",
      "Skill match & missing keyword comparison",
      "Student-approved suggestions — never fabricated experience",
      "Revised PDF and DOCX saved to your dashboard",
    ],
    ctaLabel: "Optimize One Resume — ₹9",
    ctaHref: "/optimize?plan=single",
    footnote: "Ideal for targeted applications to priority roles.",
  },
  {
    id: "unlimited-optimization",
    name: "Unlimited Job Optimization",
    priceInr: 199,
    billingLabel: "one-time",
    badge: "Best Value",
    summary:
      "Optimize your own resume across multiple job roles and companies without paying ₹9 each time.",
    features: [
      "One-time payment — lifetime personal access",
      "No extra ₹9 optimization charges for your applications",
      "Save version history across companies and roles",
      "Review and approve every suggested edit before export",
      "Fair-use protections keep the platform sustainable",
    ],
    ctaLabel: "Unlock Unlimited — ₹199",
    ctaHref: "/optimize?plan=unlimited",
    footnote:
      "Personal, non-transferable account only. Separate from the ₹49 Resume Builder workspace.",
  },
];

export const RESUME_TEMPLATES = [
  {
    id: "minimal" as const,
    name: "Minimal",
    description: "Clean single-column hierarchy with crisp spacing and classic typography.",
  },
  {
    id: "modern" as const,
    name: "Modern",
    description: "Subtle navy accent dividers with modern sans-serif section headers.",
  },
  {
    id: "professional" as const,
    name: "Professional",
    description: "Traditional corporate layout built for engineering and analyst roles.",
  },
  {
    id: "compact" as const,
    name: "Compact",
    description: "Balanced tight spacing designed to fit projects and internships on one page.",
  },
  {
    id: "elegant" as const,
    name: "Elegant",
    description: "Refined serif-forward heading hierarchy with understated horizontal rules.",
  },
] as const;

export const ANALYZER_CHECKS = [
  { label: "Resume completeness & mandatory fields", category: "Structure" },
  { label: "Single-column ATS formatting hygiene", category: "ATS Layout" },
  { label: "Readability & heading hierarchy", category: "Typography" },
  { label: "Grammar, spelling & tense consistency", category: "Language" },
  { label: "Weak bullet points & action-verb cues", category: "Impact" },
  { label: "Missing sections & graduation details", category: "Content" },
  { label: "Contact info & public link checks (LinkedIn, GitHub, Portfolio)", category: "Links" },
] as const;

export const INTERNSHIP_CATEGORIES: OpportunityCategory[] = [
  {
    title: "Software & Full-Stack Internships",
    description:
      "Roles across Python, Java, React, Node.js, Backend, Frontend, and Cloud engineering teams in India.",
    href: "/internships?category=software",
    badge: "Tech Priority",
    roles: ["Software Development", "Frontend", "Backend", "Full Stack", "Python", "Java"],
  },
  {
    title: "AI, ML & Data Internships",
    description:
      "Applied analytics, machine learning, GenAI, RAG, and data engineering internship openings.",
    href: "/internships?category=ai-data",
    badge: "High Demand",
    roles: ["AI/ML", "Data Science", "Data Analytics", "GenAI", "RAG"],
  },
  {
    title: "Business, Design & Operations Internships",
    description:
      "Non-tech and cross-functional student internships in product, analytics, finance, HR, and design.",
    href: "/internships?category=non-tech",
    badge: "All Streams",
    roles: ["Business", "Finance", "Marketing", "HR", "Design", "Operations"],
  },
];

export const FRESHER_JOB_CATEGORIES: OpportunityCategory[] = [
  {
    title: "Graduate Engineer Trainee & Entry-Level Tech",
    description:
      "Structured entry-level hiring tracks for recent engineering, CS, IT, and MCA graduates.",
    href: "/jobs?category=get",
    badge: "GET / Entry-Level",
    roles: ["Graduate Engineer Trainee", "Cloud", "DevOps", "Cybersecurity", "Testing"],
  },
  {
    title: "Software Engineer — Fresher Roles",
    description:
      "Direct employer links for 0–1 year developer roles across Bengaluru, Hyderabad, Pune, NCR, Chennai, and remote.",
    href: "/jobs?category=sde-fresher",
    badge: "Direct Apply",
    roles: ["SDE Intern-to-FTE", "Junior Developer", "Full Stack", "QA Engineer"],
  },
  {
    title: "Analyst, Business & Functional Roles",
    description:
      "Entry-level roles for commerce, management, design, and non-CS graduates across India.",
    href: "/jobs?category=business-entry",
    badge: "India-Wide",
    roles: ["Business Analyst", "Operations", "Finance", "HR Executive"],
  },
];

export const PERMITTED_JOB_SOURCES = [
  "Greenhouse",
  "Lever",
  "Ashby",
  "SmartRecruiters",
  "Adzuna",
  "Remotive",
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Build or Upload Your Resume",
    description:
      "Start the Resume Builder without logging in, or upload your existing PDF/DOCX for a free basic check.",
  },
  {
    step: "02",
    title: "Preview Free & Review Suggestions",
    description:
      "Try all 5 single-column ATS-friendly templates and approve only genuine, accurate suggestions.",
  },
  {
    step: "03",
    title: "Unlock Clean PDF & DOCX Downloads",
    description:
      "Pay ₹49 once for your resume workspace, or ₹9 per job / ₹199 unlimited for tailored optimizations.",
  },
  {
    step: "04",
    title: "Discover & Apply Directly",
    description:
      "Match your profile to internships and fresher roles across India and apply on original employer pages.",
  },
] as const;

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Can I try the Resume Builder before paying ₹49?",
    answer:
      "Yes. You can fill in your details, edit content, and preview all 5 ATS-friendly templates for free. Free previews display a 'PREVIEW – UNPAID' watermark. Create an account and complete the ₹49 one-time payment only when you are ready to download clean PDF and DOCX files.",
  },
  {
    question: "What does one ₹49 Resume Builder purchase include?",
    answer:
      "One ₹49 purchase unlocks one personal resume workspace. You can edit it, switch between all 5 templates, and download updated PDF and DOCX versions anytime at no extra charge. It does not cover multiple separate resumes for other people.",
  },
  {
    question: "How does the ₹199 Unlimited Job Optimization plan differ from ₹49?",
    answer:
      "The ₹49 plan unlocks building and downloading your base resume workspace. The ₹199 one-time plan unlocks unlimited personal job-specific optimizations (instead of paying ₹9 per job) on your own account. Fair-use protections apply to prevent automated abuse, and the ₹199 plan does not include the separate ₹49 Resume Builder purchase.",
  },
  {
    question: "Will CareerForge add fake skills or guarantee a specific ATS score?",
    answer:
      "Never. CareerForge will never fabricate skills, certifications, achievements, or experience. Every AI suggestion requires your explicit approval before insertion, and we never claim guaranteed ATS scores or job selection.",
  },
  {
    question: "How are internships and fresher jobs sourced?",
    answer:
      "We evaluate and integrate only legitimate public job feeds and employer APIs (such as Greenhouse, Lever, Ashby, SmartRecruiters, Adzuna, and Remotive) without unauthorized scraping. Every 'Apply Now' link opens the original employer application page. During Stage 1, category pages explain the upcoming verified feed rollout instead of displaying invented listings.",
  },
  {
    question: "What is your refund policy?",
    answer:
      "Failed payments never activate services. Verified duplicate payments are refunded for the extra charge. Completed resume deliveries are non-refundable after successful unlock, subject to applicable Indian consumer-protection law. See the full Refund Policy page in the footer for details.",
  },
];
