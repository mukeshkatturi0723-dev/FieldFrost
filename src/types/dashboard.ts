export interface DashboardProfile {
  id: string;
  email: string;
  full_name: string;
  college: string;
  degree: string;
  branch: string;
  graduation_year: number | null;
  email_verified_at: string | null;
  notification_preferences: {
    job_alerts: boolean;
    deadline_reminders: boolean;
    security_alerts: boolean;
  } | null;
  created_at: string;
}

export interface DashboardResume {
  id: string;
  workspace_id: string;
  title: string;
  selected_template: string;
  last_exported_at: string | null;
  updated_at: string;
  created_at: string;
}

export interface DashboardPurchase {
  id: string;
  workspace_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  currency: string;
  status: "pending" | "verified" | "failed" | "refunded";
  paid_at: string | null;
  created_at: string;
}

export interface DashboardOptimization {
  id: string;
  plan: "single" | "unlimited";
  job_title: string | null;
  company: string | null;
  amount_paise: number;
  status: "pending" | "verified" | "failed" | "refunded";
  created_at: string;
}

export interface DashboardSavedJob {
  id: string;
  title: string;
  company: string;
  location: string | null;
  work_mode: string | null;
  category: string;
  apply_url: string;
  saved_at: string;
}

export interface DashboardApplication {
  id: string;
  title: string;
  company: string;
  status: string;
  applied_at: string | null;
  created_at: string;
}

export interface DashboardNotification {
  id: string;
  category: string;
  title: string;
  message: string;
  link_href: string | null;
  read_at: string | null;
  created_at: string;
}

export interface DashboardAnalysis {
  id: string;
  source_name: string;
  source_type: string;
  overall_score: number;
  analysis_mode: string;
  created_at: string;
}

export interface DashboardOptimizationVersion {
  id: string;
  version_label: string;
  created_at: string;
}

export interface DashboardOptimizationEntitlement {
  id: string;
  plan: "single" | "unlimited";
  amount_paise: number;
  status: string;
  credits_remaining: number | null;
  granted_at: string;
}

export interface DashboardInitialData {
  profile: DashboardProfile;
  resumes: DashboardResume[];
  purchases: DashboardPurchase[];
  optimizations: DashboardOptimization[];
  savedJobs: DashboardSavedJob[];
  applications: DashboardApplication[];
  notifications: DashboardNotification[];
  analyses: DashboardAnalysis[];
  optimizationVersions: DashboardOptimizationVersion[];
  optimizationEntitlements: DashboardOptimizationEntitlement[];
}
