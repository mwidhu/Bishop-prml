import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(12).max(72),
  recaptchaToken: z.string().min(1).max(8192),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(72),
  recaptchaToken: z.string().min(1).max(8192),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  recaptchaToken: z.string().min(1).max(8192),
});

export const verifyEmailSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
});

export const enrollmentSchema = z.object({
  courseId: z.string().regex(/^[a-f\d]{24}$/i),
});

export const progressSchema = z.object({
  courseId: z.string().regex(/^[a-f\d]{24}$/i),
  lessonId: z.string().regex(/^[a-f\d]{24}$/i),
  completed: z.boolean().optional(),
  timeSpentMinutes: z.number().int().min(0).max(100_000).optional(),
});

export const assessmentAnswersSchema = z.object({
  answers: z.array(z.number().int().min(0)).min(1).max(100),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
