import { Suspense } from "react";
import { CourseDetail } from "@/components/courses/course-detail";

async function CourseDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CourseDetail slug={slug} />;
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<main className="course-detail" role="status">Loading course…</main>}>
      <CourseDetailContent params={params} />
    </Suspense>
  );
}
