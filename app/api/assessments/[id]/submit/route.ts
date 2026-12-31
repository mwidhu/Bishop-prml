import { connectToDatabase } from "@/lib/mongodb";
import { Assessment, Course, Enrollment, Lesson, Submission } from "@/lib/models";
import { ApiError, assertSameOrigin, errorResponse, json, objectIdSchema, readJson } from "@/lib/api";
import { enforceRequestRateLimit, requireUser } from "@/lib/security";
import { assessmentAnswersSchema } from "@/lib/validation";

type AssessmentQuestionRecord = {
  _id: { toString(): string };
  options: string[];
  correctOption: number;
  explanation?: string;
};

export async function POST(
  request: Request,
  context: RouteContext<"/api/assessments/[id]/submit">,
) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    await enforceRequestRateLimit(request, "assessment-submit", 10, 10 * 60 * 1000);
    const { id } = await context.params;
    const assessmentId = objectIdSchema.parse(id);
    const body = assessmentAnswersSchema.parse(await readJson(request));
    await connectToDatabase();

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      published: true,
    })
      .select("+questions.correctOption")
      .lean();
    if (!assessment) throw new ApiError(404, "Assessment not found.");
    const course = await Course.exists({
      _id: assessment.courseId,
      published: true,
    });
    const lesson = assessment.lessonId
      ? await Lesson.exists({
          _id: assessment.lessonId,
          courseId: assessment.courseId,
          published: true,
        })
      : true;
    if (!course || !lesson) throw new ApiError(404, "Assessment not found.");
    const enrollment = await Enrollment.exists({
      userId: user.id,
      courseId: assessment.courseId,
      status: "active",
    });
    if (!enrollment) throw new ApiError(403, "Enroll in the course to submit this assessment.");
    const questions = assessment.questions as AssessmentQuestionRecord[];
    if (
      body.answers.length !== questions.length ||
      body.answers.some(
        (answer, index) =>
          answer >= questions[index].options.length,
      )
    ) {
      throw new ApiError(400, "Answer selection is invalid.");
    }

    const correctCount = questions.reduce(
      (count, question, index) => count + Number(question.correctOption === body.answers[index]),
      0,
    );
    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= assessment.passingScore;
    const submission = await Submission.create({
      userId: user.id,
      assessmentId,
      answers: body.answers,
      score,
      passed,
    });

    return json({
      data: {
        submission: {
          id: submission._id.toString(),
          score,
          passed,
          submittedAt: submission.submittedAt,
          feedback: questions.map((question, index) => ({
            questionId: question._id.toString(),
            selectedOption: body.answers[index],
            correctOption: question.correctOption,
            explanation: question.explanation ?? "",
          })),
        },
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
