"use client";

import { useMemo } from "react";
import katex from "katex";

export function MathExpression({ value }: { value: string }) {
  const rendered = useMemo(() => {
    try {
      return {
        html: katex.renderToString(value, {
          displayMode: true,
          throwOnError: false,
          trust: false,
          strict: "warn",
        }),
        failed: false,
      };
    } catch {
      return { html: "", failed: true };
    }
  }, [value]);

  if (rendered.failed) {
    return (
      <p className="form-message" role="alert">
        This equation could not be rendered: <code>{value}</code>
      </p>
    );
  }
  return (
    <div
      className="lesson-equation"
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
}
