import { Suspense } from "react";
import { AssessmentPlayer } from "@/components/assessments/assessment-player";

async function AssessmentContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AssessmentPlayer id={id} />;
}

export default function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="assessment-page" role="status">Loading assessment…</main>}>
      <AssessmentContent params={params} />
    </Suspense>
  );
}
