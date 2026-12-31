import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, LearningPath } from "@/lib/models";
import { errorResponse, json } from "@/lib/api";

export async function GET() {
  await connection();
  try {
    await connectToDatabase();
    const paths = await LearningPath.find({ published: true })
      .select("title slug description level courseIds estimatedHours")
      .sort({ title: 1 })
      .lean();
    const ids = paths.flatMap((path) => path.courseIds);
    const courses = await Course.find({ _id: { $in: ids }, published: true })
      .select("title slug level estimatedHours")
      .lean();
    const coursesById = new Map(
      courses.map((course) => [course._id.toString(), course]),
    );

    return json({
      data: paths.map((path) => ({
        id: path._id.toString(),
        title: path.title,
        slug: path.slug,
        description: path.description,
        level: path.level,
        estimatedHours: path.estimatedHours,
        courses: path.courseIds.flatMap((id: { toString(): string }) => {
          const course = coursesById.get(id.toString());
          return course
            ? [
                {
                  id: course._id.toString(),
                  title: course.title,
                  slug: course.slug,
                },
              ]
            : [];
        }),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
