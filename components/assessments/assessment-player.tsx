"use client";

import { useEffect, useState } from "react";

type Assessment = {
  id: string;
  title: string;
  passingScore: number;
  questions: { id: string; prompt: string; options: string[] }[];
};
type Feedback = {
  questionId: string;
  selectedOption: number;
  correctOption: number;
  explanation: string;
};

export function AssessmentPlayer({ id }: { id: string }) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [passed, setPassed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/assessments/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as {
          data?: Assessment;
          error?: { message?: string };
        };
        if (!response.ok || !payload.data) {
          throw new Error(payload.error?.message ?? "Assessment could not be loaded.");
        }
        setAssessment(payload.data);
        setAnswers(Array(payload.data.questions.length).fill(-1) as number[]);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Assessment could not be loaded.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  async function submit() {
    if (!assessment || answers.some((answer) => answer < 0)) {
      setError("Answer every question before submitting.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/assessments/${encodeURIComponent(id)}/submit`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const payload = (await response.json()) as {
        data?: { submission: { score: number; passed: boolean; feedback: Feedback[] } };
        error?: { message?: string };
      };
      if (!response.ok || !payload.data) {
        throw new Error(payload.error?.message ?? "Submission could not be saved.");
      }
      setScore(payload.data.submission.score);
      setPassed(payload.data.submission.passed);
      setFeedback(payload.data.submission.feedback);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Submission could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="assessment-page" role="status">Loading assessment…</main>;
  if (error && !assessment) return <main className="assessment-page"><p className="form-message" role="alert">{error}</p></main>;
  if (!assessment) return null;

  return (
    <main className="assessment-page">
      <div className="assessment-shell">
        <p className="section-kicker">Assessment</p>
        <h1>{assessment.title}</h1>
        <p>Pass score: {assessment.passingScore}%</p>
        {assessment.questions.map((question, questionIndex) => {
          const result = feedback?.find((item) => item.questionId === question.id);
          return (
            <fieldset className="assessment-question" key={question.id}>
              <legend>{questionIndex + 1}. {question.prompt}</legend>
              {question.options.map((option, optionIndex) => (
                <label key={optionIndex}>
                  <input
                    type="radio"
                    name={question.id}
                    value={optionIndex}
                    checked={answers[questionIndex] === optionIndex}
                    disabled={feedback !== null}
                    onChange={() => {
                      setAnswers((previous) =>
                        previous.map((answer, index) =>
                          index === questionIndex ? optionIndex : answer,
                        ),
                      );
                    }}
                  />
                  {option}
                </label>
              ))}
              {result && (
                <p className="assessment-feedback">
                  {result.selectedOption === result.correctOption ? "Correct. " : "Not quite. "}
                  {result.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
        {error && <p className="form-message" role="alert">{error}</p>}
        {feedback ? (
          <p className="assessment-result" role="status">
            Score: {score}% — {passed ? "Passed" : "Not passed yet"}
          </p>
        ) : (
          <button className="primary-button" onClick={submit} disabled={busy}>
            {busy ? "Submitting…" : "Submit answers"}
          </button>
        )}
      </div>
    </main>
  );
}
