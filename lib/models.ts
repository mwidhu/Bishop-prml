import "server-only";

import mongoose, { Schema } from "mongoose";
import {
  DONATION_MAX_AMOUNT,
  DONATION_MIN_AMOUNT,
} from "@/lib/donation-core";

const { ObjectId } = Schema.Types;

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    emailVerified: { type: Boolean, default: false, required: true },
    emailVerifiedAt: { type: Date, default: null },
    googleSubject: { type: String, default: undefined },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student",
      required: true,
    },
    profile: {
      bio: { type: String, maxlength: 500 },
      avatarUrl: { type: String, maxlength: 2048 },
    },
  },
  { timestamps: true, collection: "users" },
);
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ googleSubject: 1 }, { unique: true, sparse: true });

const CourseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, required: true, maxlength: 100 },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    thumbnail: { type: String, maxlength: 2048 },
    instructor: { type: ObjectId, ref: "User", default: null },
    estimatedHours: { type: Number, min: 0, required: true },
    published: { type: Boolean, default: false, required: true },
  },
  { timestamps: true, collection: "courses" },
);
CourseSchema.index({ slug: 1 }, { unique: true });
CourseSchema.index({ published: 1, category: 1, createdAt: -1 });

const LessonSchema = new Schema(
  {
    courseId: { type: ObjectId, ref: "Course", required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    order: { type: Number, min: 0, required: true },
    content: { type: [Schema.Types.Mixed], required: true, default: [] },
    estimatedMinutes: { type: Number, min: 1, required: true },
    published: { type: Boolean, default: false, required: true },
  },
  { timestamps: true, collection: "lessons" },
);
LessonSchema.index({ slug: 1 }, { unique: true });
LessonSchema.index({ courseId: 1, order: 1 });
LessonSchema.index({ courseId: 1, published: 1 });

const LearningPathSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, required: true, maxlength: 5000 },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    courseIds: [{ type: ObjectId, ref: "Course" }],
    estimatedHours: { type: Number, min: 0, required: true },
    published: { type: Boolean, default: false, required: true },
  },
  { timestamps: true, collection: "learning_paths" },
);
LearningPathSchema.index({ slug: 1 }, { unique: true });
LearningPathSchema.index({ published: 1, level: 1 });

const EnrollmentSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    courseId: { type: ObjectId, ref: "Course", required: true },
    enrolledAt: { type: Date, default: Date.now, required: true },
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
      required: true,
    },
    completedAt: { type: Date, default: null },
  },
  { collection: "enrollments" },
);
EnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });
EnrollmentSchema.index({ userId: 1, enrolledAt: -1 });

const PaymentSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", default: null },
    purpose: { type: String, enum: ["donation"], required: true },
    merchantReference: { type: String, required: true, unique: true },
    idempotencyKeyHash: { type: String, required: true, unique: true, select: false },
    receiptTokenHash: { type: String, required: true, select: false },
    orderTrackingId: { type: String, default: undefined, unique: true, sparse: true },
    redirectUrl: { type: String, default: undefined, select: false },
    submissionLeaseUntil: { type: Date, default: null, select: false },
    amount: {
      type: Number,
      min: DONATION_MIN_AMOUNT,
      max: DONATION_MAX_AMOUNT,
      required: true,
    },
    currency: { type: String, enum: ["UGX"], required: true },
    paymentProvider: { type: String, enum: ["pesapal"], required: true },
    paymentMethod: { type: String, default: null, maxlength: 80 },
    status: {
      type: String,
      enum: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
      default: "PENDING",
      required: true,
    },
    confirmationCode: { type: String, default: null, maxlength: 120 },
    failureReason: { type: String, default: null, maxlength: 240 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "payments" },
);
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ status: 1, createdAt: -1 });

const ProgressSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    courseId: { type: ObjectId, ref: "Course", required: true },
    lessonId: { type: ObjectId, ref: "Lesson", required: true },
    completed: { type: Boolean, default: false, required: true },
    timeSpentMinutes: { type: Number, min: 0, default: 0, required: true },
    lastAccessedAt: { type: Date, default: Date.now, required: true },
  },
  { collection: "progress" },
);
ProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
ProgressSchema.index({ userId: 1, courseId: 1 });

const AssessmentQuestionSchema = new Schema(
  {
    prompt: { type: String, required: true, maxlength: 5000 },
    options: { type: [String], required: true },
    correctOption: { type: Number, min: 0, required: true, select: false },
    explanation: { type: String, maxlength: 5000 },
  },
  { _id: true },
);

const AssessmentSchema = new Schema(
  {
    courseId: { type: ObjectId, ref: "Course", required: true },
    lessonId: { type: ObjectId, ref: "Lesson", default: null },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    type: { type: String, enum: ["multiple-choice"], required: true },
    questions: { type: [AssessmentQuestionSchema], required: true, minlength: 1 },
    passingScore: { type: Number, min: 0, max: 100, required: true },
    published: { type: Boolean, default: false, required: true },
  },
  { timestamps: true, collection: "assessments" },
);
AssessmentSchema.index({ courseId: 1, published: 1 });

const SubmissionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    assessmentId: { type: ObjectId, ref: "Assessment", required: true },
    answers: [{ type: Number, min: 0 }],
    score: { type: Number, min: 0, max: 100, required: true },
    passed: { type: Boolean, required: true },
    submittedAt: { type: Date, default: Date.now, required: true },
  },
  { collection: "submissions" },
);
SubmissionSchema.index({ userId: 1, assessmentId: 1, submittedAt: -1 });

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, required: true, maxlength: 5000 },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    category: { type: String, required: true, maxlength: 100 },
    instructions: { type: [String], default: [] },
    labUrl: { type: String, maxlength: 2048, default: null },
    published: { type: Boolean, default: false, required: true },
  },
  { timestamps: true, collection: "projects" },
);
ProjectSchema.index({ slug: 1 }, { unique: true });
ProjectSchema.index({ published: 1, category: 1 });

const CertificateSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    courseId: { type: ObjectId, ref: "Course", required: true },
    certificateNumber: { type: String, required: true, trim: true },
    issuedAt: { type: Date, default: Date.now, required: true },
    status: {
      type: String,
      enum: ["issued", "revoked"],
      default: "issued",
      required: true,
    },
  },
  { collection: "certificates" },
);
CertificateSchema.index({ certificateNumber: 1 }, { unique: true });
CertificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const RateLimitSchema = new Schema(
  {
    key: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    windowStartedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "rate_limits" },
);
RateLimitSchema.index({ key: 1 }, { unique: true });
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const User =
  mongoose.models.User ?? mongoose.model("User", UserSchema, "users");
export const Course =
  mongoose.models.Course ?? mongoose.model("Course", CourseSchema, "courses");
export const Lesson =
  mongoose.models.Lesson ?? mongoose.model("Lesson", LessonSchema, "lessons");
export const LearningPath =
  mongoose.models.LearningPath ??
  mongoose.model("LearningPath", LearningPathSchema, "learning_paths");
export const Enrollment =
  mongoose.models.Enrollment ??
  mongoose.model("Enrollment", EnrollmentSchema, "enrollments");
export const Payment =
  mongoose.models.Payment ?? mongoose.model("Payment", PaymentSchema, "payments");
export const Progress =
  mongoose.models.Progress ??
  mongoose.model("Progress", ProgressSchema, "progress");
export const Assessment =
  mongoose.models.Assessment ??
  mongoose.model("Assessment", AssessmentSchema, "assessments");
export const Submission =
  mongoose.models.Submission ??
  mongoose.model("Submission", SubmissionSchema, "submissions");
export const Project =
  mongoose.models.Project ??
  mongoose.model("Project", ProjectSchema, "projects");
export const Certificate =
  mongoose.models.Certificate ??
  mongoose.model("Certificate", CertificateSchema, "certificates");
export const RateLimit =
  mongoose.models.RateLimit ??
  mongoose.model("RateLimit", RateLimitSchema, "rate_limits");
