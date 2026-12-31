import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Lesson } from "@/lib/models";
import { ApiError, errorResponse, json } from "@/lib/api";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/lessons/[slug]">,
) {
  await connection();
  try {
    await connectToDatabase();
    const { slug } = await context.params;
    const lesson = await Lesson.findOne({ slug, published: true }).lean();
    if (!lesson) throw new ApiError(404, "Lesson not found.");

    const course = await Course.findOne({
      _id: lesson.courseId,
      published: true,
    })
      .select("title slug")
      .lean();
    if (!course) throw new ApiError(404, "Lesson not found.");

    const siblings = await Lesson.find({
      courseId: lesson.courseId,
      published: true,
    })
      .select("title slug order")
      .sort({ order: 1 })
      .lean();
    const lessonIndex = siblings.findIndex(
      (item) => item._id.toString() === lesson._id.toString(),
    );

    return json({
      data: {
        lesson: {
          id: lesson._id.toString(),
          title: lesson.title,
          slug: lesson.slug,
          order: lesson.order,
          content: lesson.content,
          estimatedMinutes: lesson.estimatedMinutes,
        },
        course: { id: course._id.toString(), title: course.title, slug: course.slug },
        navigation: {
          previous: siblings[lessonIndex - 1]
            ? {
                title: siblings[lessonIndex - 1].title,
                slug: siblings[lessonIndex - 1].slug,
              }
            : null,
          next: siblings[lessonIndex + 1]
            ? {
                title: siblings[lessonIndex + 1].title,
                slug: siblings[lessonIndex + 1].slug,
              }
            : null,
        },
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
