import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Enrollment } from "@/lib/models";
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from "@/lib/api";
import { requireUser } from "@/lib/security";
import { enrollmentSchema, paginationSchema } from "@/lib/validation";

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
    const enrollments = await Enrollment.find({ userId: user.id })
      .sort({ enrolledAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    const [courses, total] = await Promise.all([
      Course.find({
        _id: { $in: enrollments.map((entry) => entry.courseId) },
        published: true,
      })
        .select("title slug description level")
        .lean(),
      Enrollment.countDocuments({ userId: user.id }),
    ]);
    const coursesById = new Map(courses.map((course) => [course._id.toString(), course]));

    return json({
      data: enrollments.flatMap((enrollment) => {
        const course = coursesById.get(enrollment.courseId.toString());
        return course
          ? [
              {
                id: enrollment._id.toString(),
                enrolledAt: enrollment.enrolledAt,
                status: enrollment.status,
                completedAt: enrollment.completedAt,
                course: {
                  id: course._id.toString(),
                  title: course.title,
                  slug: course.slug,
                  description: course.description,
                  level: course.level,
                },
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
    const body = enrollmentSchema.parse(await readJson(request));
    await connectToDatabase();

    const course = await Course.exists({
      _id: body.courseId,
      published: true,
    });
    if (!course) throw new ApiError(404, "Course not found.");

    const enrollment = await Enrollment.findOneAndUpdate(
      { userId: user.id, courseId: body.courseId },
      {
        $setOnInsert: {
          userId: user.id,
          courseId: body.courseId,
          status: "active",
          enrolledAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return json(
      {
        data: {
          enrollment: {
            id: enrollment._id.toString(),
            courseId: enrollment.courseId.toString(),
            status: enrollment.status,
            enrolledAt: enrollment.enrolledAt,
          },
        },
      },
      200,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
