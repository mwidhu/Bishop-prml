import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Enrollment, Lesson, Progress } from "@/lib/models";
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from "@/lib/api";
import { requireUser } from "@/lib/security";
import { paginationSchema, progressSchema } from "@/lib/validation";

export async function GET(request: Request) {
  await connection();
  try {
    const user = await requireUser();
    await connectToDatabase();
    const url = new URL(request.url);
    const { page, limit } = paginationSchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
    const courseId = url.searchParams.get("courseId");
    const lessonId = url.searchParams.get("lessonId");
    if (courseId && !/^[a-f\d]{24}$/i.test(courseId)) {
      throw new ApiError(400, "Invalid course ID.");
    }
    if (lessonId && !/^[a-f\d]{24}$/i.test(lessonId)) {
      throw new ApiError(400, "Invalid lesson ID.");
    }
    const filter = {
      userId: user.id,
      ...(courseId ? { courseId } : {}),
      ...(lessonId ? { lessonId } : {}),
    };
    const [items, total] = await Promise.all([
      Progress.find(filter)
        .sort({ lastAccessedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Progress.countDocuments(filter),
    ]);
    const courseIds = [...new Set(items.map((item) => item.courseId.toString()))];
    const lessonIds = [...new Set(items.map((item) => item.lessonId.toString()))];
    const [courses, lessons] = await Promise.all([
      Course.find({ _id: { $in: courseIds }, published: true })
        .select("title slug")
        .lean(),
      Lesson.find({ _id: { $in: lessonIds }, published: true })
        .select("title slug")
        .lean(),
    ]);
    const courseById = new Map(courses.map((course) => [course._id.toString(), course]));
    const lessonById = new Map(lessons.map((lesson) => [lesson._id.toString(), lesson]));

    return json({
      data: items.flatMap((item) => {
        const course = courseById.get(item.courseId.toString());
        const lesson = lessonById.get(item.lessonId.toString());
        return course && lesson
          ? [
              {
                id: item._id.toString(),
                completed: item.completed,
                timeSpentMinutes: item.timeSpentMinutes,
                lastAccessedAt: item.lastAccessedAt,
                course: { id: course._id.toString(), title: course.title, slug: course.slug },
                lesson: { id: lesson._id.toString(), title: lesson.title, slug: lesson.slug },
              },
            ]
          : [];
      }),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const body = progressSchema.parse(await readJson(request));
    await connectToDatabase();

    const lesson = await Lesson.exists({
      _id: body.lessonId,
      courseId: body.courseId,
      published: true,
    });
    const course = await Course.exists({
      _id: body.courseId,
      published: true,
    });
    if (!lesson || !course) throw new ApiError(404, "Lesson not found.");

    const enrollment = await Enrollment.exists({
      userId: user.id,
      courseId: body.courseId,
      status: "active",
    });
    if (!enrollment) {
      throw new ApiError(403, "Enroll in this course before saving progress.");
    }

    const update: Record<string, unknown> = {
      lastAccessedAt: new Date(),
    };
    if (body.completed !== undefined) update.completed = body.completed;
    if (body.timeSpentMinutes !== undefined) {
      update.timeSpentMinutes = body.timeSpentMinutes;
    }
    const setOnInsert: Record<string, unknown> = {
      userId: user.id,
      courseId: body.courseId,
      lessonId: body.lessonId,
    };
    if (body.completed === undefined) setOnInsert.completed = false;
    if (body.timeSpentMinutes === undefined) {
      setOnInsert.timeSpentMinutes = 0;
    }
    const updateOperators = {
      $set: update,
      $setOnInsert: setOnInsert,
      ...(body.timeSpentMinutes !== undefined
        ? { $max: { timeSpentMinutes: body.timeSpentMinutes } }
        : {}),
    };

    const progress = await Progress.findOneAndUpdate(
      { userId: user.id, lessonId: body.lessonId },
      updateOperators,
      { upsert: true, new: true, setDefaultsOnInsert: false },
    );
    return json({
      data: {
        progress: {
          id: progress._id.toString(),
          completed: progress.completed,
          timeSpentMinutes: progress.timeSpentMinutes,
          lastAccessedAt: progress.lastAccessedAt,
        },
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
