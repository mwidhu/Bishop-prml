import { z } from "zod";
import {
  DONATION_MAX_AMOUNT,
  DONATION_MIN_AMOUNT,
} from "@/lib/donation-core";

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

export const enrollmentSchema = z.object({
  courseId: z.string().regex(/^[a-f\d]{24}$/i),
});

const optionalContactEmail = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().email().max(254).optional(),
);

const optionalContactPhone = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(7).max(30).regex(/^[+\d() .-]+$/).optional(),
);

export const donationSchema = z
  .object({
    amount: z.number().int().min(DONATION_MIN_AMOUNT).max(DONATION_MAX_AMOUNT),
    idempotencyKey: z.uuid(),
    email: optionalContactEmail,
    phone: optionalContactPhone,
    firstName: z.string().trim().max(80).optional(),
    lastName: z.string().trim().max(80).optional(),
  })
  .refine((value) => value.email || value.phone, {
    message: "Provide an email address or phone number for Pesapal checkout.",
    path: ["email"],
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
