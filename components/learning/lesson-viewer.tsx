/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MathExpression } from "@/components/learning/math-expression";

type ContentBlock = {
  type: string;
  heading?: string;
  body?: string;
  text?: string;
  equation?: string;
  code?: string;
  language?: string;
  src?: string;
  alt?: string;
  url?: string;
  label?: string;
};

type LessonData = {
  lesson: {
    id: string;
    title: string;
    slug: string;
    order: number;
    content: unknown[];
    estimatedMinutes: number;
  };
  course: { id: string; title: string; slug: string };
  navigation: {
    previous: { title: string; slug: string } | null;
    next: { title: string; slug: string } | null;
  };
};

type LessonResponse = {
  data?: LessonData;
  error?: { message?: string };
};

function isContentBlock(value: unknown): value is ContentBlock {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof value.type === "string"
  );
}

function safeWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function renderBlock(block: ContentBlock, index: number) {
  const body = block.body ?? block.text ?? "";
  switch (block.type) {
    case "text":
    case "practical":
      return (
        <section className="lesson-block" key={index}>
          {block.heading && <h2>{block.heading}</h2>}
          <p>{body}</p>
        </section>
      );
    case "equation":
      return block.equation ? (
        <MathExpression key={index} value={block.equation} />
      ) : null;
    case "code":
      return (
        <section className="lesson-block" key={index}>
          {block.heading && <h2>{block.heading}</h2>}
          <pre className="lesson-code">
            <code>{block.code ?? ""}</code>
          </pre>
        </section>
      );
    case "image": {
      const src = block.src ? safeWebUrl(block.src) : null;
      return src ? (
        <figure className="lesson-block" key={index}>
          {/* External content is only rendered as a normal image, never HTML. */}
          <img src={src} alt={block.alt ?? ""} loading="lazy" />
          {block.label && <figcaption>{block.label}</figcaption>}
        </figure>
      ) : null;
    }
    case "video": {
      const url = block.url ? safeWebUrl(block.url) : null;
      return url ? (
        <p className="lesson-block" key={index}>
          <a href={url} target="_blank" rel="noreferrer">
            Watch: {block.label ?? "lesson video"}
          </a>
        </p>
      ) : null;
    }
    case "diagram":
    case "interactive":
      return (
        <section className="lesson-block lesson-note" key={index}>
          {block.heading && <h2>{block.heading}</h2>}
          <p>{body || "This learning activity is not available yet."}</p>
        </section>
      );
    default:
      return null;
  }
}

export function LessonViewer({
  courseSlug,
  lessonSlug,
}: {
  courseSlug: string;
  lessonSlug: string;
}) {
  const [result, setResult] = useState<LessonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolled, setEnrolled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    startedAt.current = Date.now();
    fetch(`/api/lessons/${encodeURIComponent(lessonSlug)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as LessonResponse;
        if (!response.ok || !payload.data) {
          throw new Error(payload.error?.message ?? "Lesson could not be loaded.");
        }
        setResult(payload.data);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Lesson could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [lessonSlug]);

  async function saveProgress() {
    if (!result) return;
    setBusy(true);
    setError("");
    try {
      if (!enrolled) {
        const enrollmentResponse = await fetch("/api/enrollments", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ courseId: result.course.id }),
        });
        if (!enrollmentResponse.ok) {
          const payload = (await enrollmentResponse.json()) as {
            error?: { message?: string };
          };
          throw new Error(
            payload.error?.message ??
              (enrollmentResponse.status === 401
                ? "Sign in to save your progress."
                : "Course enrollment is required to save progress."),
          );
        }
        setEnrolled(true);
      }

      const progressResponse = await fetch(
        `/api/progress?courseId=${encodeURIComponent(result.course.id)}&lessonId=${encodeURIComponent(result.lesson.id)}`,
        { cache: "no-store" },
      );
      let previousMinutes = 0;
      if (progressResponse.ok) {
        const progressPayload = (await progressResponse.json()) as {
          data?: { timeSpentMinutes: number }[];
        };
        previousMinutes = progressPayload.data?.[0]?.timeSpentMinutes ?? 0;
      }

      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          courseId: result.course.id,
          lessonId: result.lesson.id,
          completed: true,
          timeSpentMinutes:
            previousMinutes +
            Math.max(1, Math.ceil((Date.now() - startedAt.current) / 60_000)),
        }),
      });
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Progress could not be saved.");
      }
      setEnrolled(true);
      setSaved(true);
      setError("Lesson marked complete. Your progress has been saved.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Progress could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="lesson-viewer" role="status">Loading lesson…</main>;
  if (!result) {
    return <main className="lesson-viewer"><p className="form-message" role="alert">{error}</p></main>;
  }
  if (result.course.slug !== courseSlug) {
    return <main className="lesson-viewer"><p className="form-message" role="alert">This lesson does not belong to that course.</p></main>;
  }

  return (
    <main className="lesson-viewer">
      <p className="section-kicker">
        <Link href={`/courses/${encodeURIComponent(result.course.slug)}`}>
          {result.course.title}
        </Link>{" "}
        · Lesson {result.lesson.order + 1}
      </p>
      <h1>{result.lesson.title}</h1>
      <p>{result.lesson.estimatedMinutes} minutes</p>
      {result.lesson.content.filter(isContentBlock).map(renderBlock)}
      {result.lesson.content.length === 0 && (
        <p>Lesson content is being prepared.</p>
      )}
      <div className="lesson-controls">
        {result.navigation.previous ? (
          <Link
            className="outline-button"
            href={`/learn/${encodeURIComponent(courseSlug)}/${encodeURIComponent(result.navigation.previous.slug)}`}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Previous
          </Link>
        ) : <span />}
        <button className="primary-button" onClick={saveProgress} disabled={busy}>
          {busy ? "Saving…" : saved ? "Lesson complete" : "Mark lesson complete"}
          {!busy && <ArrowRight size={17} aria-hidden="true" />}
        </button>
        {result.navigation.next && (
          <Link
            className="outline-button"
            href={`/learn/${encodeURIComponent(courseSlug)}/${encodeURIComponent(result.navigation.next.slug)}`}
          >
            Next
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {error && <p className="course-notice" role="status">{error}</p>}
    </main>
  );
}
