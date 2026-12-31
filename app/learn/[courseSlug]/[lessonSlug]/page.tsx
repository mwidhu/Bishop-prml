import { Suspense } from "react";
import { LessonViewer } from "@/components/learning/lesson-viewer";

async function LessonContent({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;
  return (
    <LessonViewer
      key={`${courseSlug}:${lessonSlug}`}
      courseSlug={courseSlug}
      lessonSlug={lessonSlug}
    />
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  return (
    <Suspense fallback={<main className="lesson-viewer" role="status">Loading lesson…</main>}>
      <LessonContent params={params} />
    </Suspense>
  );
}
