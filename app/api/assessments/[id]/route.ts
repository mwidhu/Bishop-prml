import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Assessment, Course, Enrollment, Lesson } from "@/lib/models";
import { ApiError, errorResponse, json, objectIdSchema } from "@/lib/api";
import { requireUser } from "@/lib/security";

type AssessmentQuestionRecord = {
  _id: { toString(): string };
  prompt: string;
  options: string[];
};

export async function GET(
  _request: Request,
  context: RouteContext<"/api/assessments/[id]">,
) {
  await connection();
  try {
    const user = await requireUser();
    await connectToDatabase();
    const { id } = await context.params;
    const assessmentId = objectIdSchema.parse(id);
    const assessment = await Assessment.findOne({
      _id: assessmentId,
      published: true,
    })
      .select("-questions.correctOption")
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
    const enrolled = await Enrollment.exists({
      userId: user.id,
      courseId: assessment.courseId,
      status: "active",
    });
    if (!enrolled) throw new ApiError(403, "Enroll in the course to access this assessment.");

    return json({
      data: {
        id: assessment._id.toString(),
        courseId: assessment.courseId.toString(),
        lessonId: assessment.lessonId?.toString() ?? null,
        title: assessment.title,
        type: assessment.type,
        passingScore: assessment.passingScore,
        questions: assessment.questions.map((question: AssessmentQuestionRecord) => ({
          id: question._id.toString(),
          prompt: question.prompt,
          options: question.options,
        })),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
