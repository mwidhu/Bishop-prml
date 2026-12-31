"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

type CourseDetails = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  estimatedHours: number;
};

type LessonSummary = {
  id: string;
  title: string;
  slug: string;
  order: number;
  estimatedMinutes: number;
};

type CourseResponse = {
  data?: { course: CourseDetails; lessons: LessonSummary[] };
  error?: { message?: string };
};

export function CourseDetail({ slug }: { slug: string }) {
  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/courses/${encodeURIComponent(slug)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = (await response.json()) as CourseResponse;
        if (!response.ok || !result.data) {
          throw new Error(result.error?.message ?? "Course could not be loaded.");
        }
        setCourse(result.data.course);
        setLessons(result.data.lessons);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Course could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [slug]);

  async function enroll() {
    if (!course) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        if (response.status === 401) {
          setError("Sign in to enroll in this course.");
        } else {
          setError(result.error?.message ?? "Enrollment could not be saved.");
        }
        return;
      }
      setError("You’re enrolled. Your progress will be saved as you learn.");
    } catch {
      setError("Enrollment could not be saved. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="course-detail" role="status">Loading course…</main>;
  if (error && !course) {
    return <main className="course-detail"><p className="form-message">{error}</p></main>;
  }
  if (!course) return null;

  return (
    <main className="course-detail">
      <p className="section-kicker">{course.category} · {course.level}</p>
      <h1>{course.title}</h1>
      <p>{course.description}</p>
      <p className="catalog-meta">{course.estimatedHours} estimated hours</p>
      <button className="primary-button course-action" onClick={enroll} disabled={busy}>
        {busy ? "Saving…" : "Enroll in this course"}
        {!busy && <ArrowRight size={17} aria-hidden="true" />}
      </button>
      {error && <p className="course-notice" role="status">{error}</p>}

      <h2 className="lesson-heading">Lessons</h2>
      {lessons.length === 0 ? (
        <p>Lessons for this course are being prepared.</p>
      ) : (
        <div className="lesson-list">
          {lessons.map((lesson) => (
            <Link
              key={lesson.id}
              href={`/learn/${encodeURIComponent(course.slug)}/${encodeURIComponent(lesson.slug)}`}
            >
              <span>{String(lesson.order + 1).padStart(2, "0")} &nbsp; {lesson.title}</span>
              <span>{lesson.estimatedMinutes} min</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
