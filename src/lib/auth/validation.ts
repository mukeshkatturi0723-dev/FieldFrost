import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160),
  password: z.string().min(1, "Password is required").max(128),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(120, "Full name must be 120 characters or fewer"),
    email: z.string().trim().email("Enter a valid email address").max(160),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/\d/, "Password must include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    college: z
      .string()
      .trim()
      .min(2, "College / university name is required")
      .max(180),
    degree: z.string().trim().min(2, "Degree is required").max(120),
    branch: z.string().trim().min(2, "Branch / specialization is required").max(120),
    graduationYear: z
      .string()
      .trim()
      .regex(/^\d{4}$/, "Enter a 4-digit graduation year")
      .refine(
        (v) => Number(v) >= 1980 && Number(v) <= 2035,
        "Graduation year must be between 1980 and 2035"
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/\d/, "Password must include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const profileUpdateSchema = z.object({
  college: z.string().trim().min(2, "College is required").max(180),
  degree: z.string().trim().min(2, "Degree is required").max(120),
  branch: z.string().trim().min(2, "Branch is required").max(120),
  graduationYear: z
    .number()
    .int()
    .min(1980, "Graduation year must be between 1980 and 2035")
    .max(2035, "Graduation year must be between 1980 and 2035")
    .nullable(),
  notificationPreferences: z
    .object({
      job_alerts: z.boolean(),
      deadline_reminders: z.boolean(),
      security_alerts: z.boolean(),
    })
    .optional(),
});
