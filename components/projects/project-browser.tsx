"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Project = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  instructions: string[];
  labUrl: string | null;
};

type ProjectsResponse = {
  data?: Project[];
  error?: { message?: string };
};

function safeProjectUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function ProjectBrowser() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/projects", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as ProjectsResponse;
        if (!response.ok) {
          throw new Error(result.error?.message ?? "Projects could not be loaded.");
        }
        setProjects(result.data ?? []);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Projects could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <main className="catalog-page">
      <div className="catalog-shell">
        <p className="section-kicker">Practical projects</p>
        <h1>Learn by building and exploring.</h1>
        <p className="catalog-intro">
          Apply core ideas through guided projects and connect theory to
          experiments in the PRML Laboratory.
        </p>
        {loading ? (
          <p className="catalog-state" role="status">Loading published projects…</p>
        ) : error ? (
          <p className="form-message" role="alert">{error}</p>
        ) : projects.length === 0 ? (
          <div className="catalog-empty">
            <h2>Projects are being prepared.</h2>
            <p>Published practical projects will appear here.</p>
          </div>
        ) : (
          <div className="catalog-grid">
            {projects.map((project) => (
              <article className="catalog-card" key={project.id}>
                <span className="catalog-meta">
                  {project.category} · {project.difficulty}
                </span>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                {project.instructions.length > 0 && (
                  <ol className="project-instructions">
                    {project.instructions.map((instruction) => (
                      <li key={instruction}>{instruction}</li>
                    ))}
                  </ol>
                )}
                {project.labUrl && safeProjectUrl(project.labUrl) && (
                  <a
                    className="text-link"
                    href={safeProjectUrl(project.labUrl) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open the laboratory <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
