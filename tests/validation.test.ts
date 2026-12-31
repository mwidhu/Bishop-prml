import assert from "node:assert/strict";
import test from "node:test";
import {
  assessmentAnswersSchema,
  enrollmentSchema,
  paginationSchema,
  progressSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "../lib/validation";

test("registration trims names and normalizes email", () => {
  const parsed = registerSchema.parse({
    name: "  Ada Lovelace ",
    email: " ADA@EXAMPLE.ORG ",
    password: "A-long-example-passphrase",
    recaptchaToken: "test-token",
  });

  assert.equal(parsed.name, "Ada Lovelace");
  assert.equal(parsed.email, "ada@example.org");
});

test("registration rejects short passwords and missing reCAPTCHA tokens", () => {
  assert.equal(
    registerSchema.safeParse({
      name: "Ada",
      email: "ada@example.org",
      password: "short",
      recaptchaToken: "test-token",
    }).success,
    false,
  );
  assert.equal(
    registerSchema.safeParse({
      name: "Ada",
      email: "ada@example.org",
      password: "A-long-example-passphrase",
      recaptchaToken: "",
    }).success,
    false,
  );
});

test("verification and resend requests validate tokens, email, and CAPTCHA", () => {
  const token = "a".repeat(43);
  assert.equal(verifyEmailSchema.safeParse({ token }).success, true);
  assert.equal(verifyEmailSchema.safeParse({ token: "short" }).success, false);
  assert.deepEqual(
    resendVerificationSchema.parse({
      email: " ADA@EXAMPLE.ORG ",
      recaptchaToken: "test-token",
    }),
    { email: "ada@example.org", recaptchaToken: "test-token" },
  );
  assert.equal(
    resendVerificationSchema.safeParse({
      email: "not-an-email",
      recaptchaToken: "test-token",
    }).success,
    false,
  );
});

test("enrollment and progress validate Mongo identifiers", () => {
  const courseId = "0123456789abcdef01234567";
  const lessonId = "abcdef0123456789abcdef01";

  assert.equal(enrollmentSchema.safeParse({ courseId }).success, true);
  assert.equal(enrollmentSchema.safeParse({ courseId: "not-an-id" }).success, false);
  assert.equal(
    progressSchema.safeParse({ courseId, lessonId, completed: true }).success,
    true,
  );
  assert.equal(
    progressSchema.safeParse({
      courseId,
      lessonId,
      timeSpentMinutes: -1,
    }).success,
    false,
  );
});

test("pagination defaults and enforces bounded page sizes", () => {
  assert.deepEqual(paginationSchema.parse({}), { page: 1, limit: 20 });
  assert.equal(paginationSchema.safeParse({ page: 0 }).success, false);
  assert.equal(paginationSchema.safeParse({ limit: 51 }).success, false);
});

test("assessment submissions accept only nonnegative integer answer indexes", () => {
  assert.equal(assessmentAnswersSchema.safeParse({ answers: [0, 2] }).success, true);
  assert.equal(assessmentAnswersSchema.safeParse({ answers: [-1] }).success, false);
  assert.equal(assessmentAnswersSchema.safeParse({ answers: [1.5] }).success, false);
});
