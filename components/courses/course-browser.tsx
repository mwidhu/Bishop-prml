"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  estimatedHours: number;
};
type LearningPath = {
  id: string;
  title: string;
  description: string;
  level: string;
  estimatedHours: number;
  courses: { id: string; title: string; slug: string }[];
};

type CoursesResult = {
  data?: Course[];
  error?: { message?: string };
};
type LearningPathsResult = {
  data?: LearningPath[];
  error?: { message?: string };
};

export function CourseBrowser() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch("/api/courses", { cache: "no-store", signal: controller.signal }),
      fetch("/api/learning-paths", {
        cache: "no-store",
        signal: controller.signal,
      }),
    ])
      .then(async ([courseResponse, pathResponse]) => {
        const [courseResult, pathResult] = (await Promise.all([
          courseResponse.json(),
          pathResponse.json(),
        ])) as [CoursesResult, LearningPathsResult];
        if (!courseResponse.ok || !pathResponse.ok) {
          throw new Error(
            courseResult.error?.message ??
              pathResult.error?.message ??
              "Learning content could not be loaded.",
          );
        }
        setCourses(courseResult.data ?? []);
        setPaths(pathResult.data ?? []);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Courses could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <main className="catalog-page">
      <div className="catalog-shell">
        <p className="section-kicker">Learning paths</p>
        <h1>Build your understanding of AI.</h1>
        <p className="catalog-intro">
          Follow a structured journey from AI fundamentals to mathematical
          foundations and practical machine-learning experiments.
        </p>
        {loading ? (
          <p className="catalog-state" role="status">Loading published courses…</p>
        ) : error ? (
          <p className="form-message" role="alert">{error}</p>
        ) : (
          <>
            <section className="catalog-section">
              <h2>Learning paths</h2>
              {paths.length ? (
                <div className="catalog-grid">
                  {paths.map((path) => (
                    <article className="catalog-card" key={path.id}>
                      <span className="catalog-meta">{path.level} learning path</span>
                      <h3>{path.title}</h3>
                      <p>{path.description}</p>
                      <div className="catalog-card-bottom">
                        <span>{path.estimatedHours} estimated hours</span>
                      </div>
                      {path.courses.length > 0 && (
                        <ul className="path-course-list">
                          {path.courses.map((course) => (
                            <li key={course.id}>
                              <Link href={`/courses/${course.slug}`}>
                                {course.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="catalog-state">No published learning paths yet.</p>
              )}
            </section>
            <section className="catalog-section">
              <h2>Courses</h2>
              {courses.length ? (
                <div className="catalog-grid">
                  {courses.map((course) => (
                    <article className="catalog-card" key={course.id}>
                      <span className="catalog-meta">
                        {course.category} · {course.level}
                      </span>
                      <h3>{course.title}</h3>
                      <p>{course.description}</p>
                      <div className="catalog-card-bottom">
                        <span>{course.estimatedHours} estimated hours</span>
                        <Link href={`/courses/${course.slug}`} aria-label={`View ${course.title}`}>
                          <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="catalog-empty">
                  <h3>Courses are being prepared.</h3>
                  <p>No published courses are available yet.</p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
