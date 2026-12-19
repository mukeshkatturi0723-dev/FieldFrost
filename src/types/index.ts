export type ServiceId = "resume-builder" | "single-optimization" | "unlimited-optimization";

export interface ServicePlan {
  id: ServiceId;
  name: string;
  priceInr: number;
  billingLabel: string;
  badge?: string;
  featured?: boolean;
  summary: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  footnote: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface OpportunityCategory {
  title: string;
  description: string;
  href: string;
  roles: string[];
  badge: string;
}

export type ResumeTemplateId =
  | "minimal"
  | "modern"
  | "professional"
  | "compact"
  | "elegant";
