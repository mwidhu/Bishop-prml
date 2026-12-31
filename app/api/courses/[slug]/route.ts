import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Lesson } from "@/lib/models";
import { ApiError, errorResponse, json } from "@/lib/api";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/courses/[slug]">,
) {
  await connection();
  try {
    await connectToDatabase();
    const { slug } = await context.params;
    const course = await Course.findOne({ slug, published: true })
      .select("title slug description category level thumbnail instructor estimatedHours")
      .lean();
    if (!course) throw new ApiError(404, "Course not found.");

    const lessons = await Lesson.find({
      courseId: course._id,
      published: true,
    })
      .select("title slug order estimatedMinutes")
      .sort({ order: 1 })
      .lean();

    return json({
      data: {
        course: {
          id: course._id.toString(),
          title: course.title,
          slug: course.slug,
          description: course.description,
          category: course.category,
          level: course.level,
          thumbnail: course.thumbnail ?? null,
          instructor: course.instructor?.toString() ?? null,
          estimatedHours: course.estimatedHours,
        },
        lessons: lessons.map((lesson) => ({
          id: lesson._id.toString(),
          title: lesson.title,
          slug: lesson.slug,
          order: lesson.order,
          estimatedMinutes: lesson.estimatedMinutes,
        })),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
