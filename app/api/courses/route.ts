import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Course } from "@/lib/models";
import { errorResponse, json } from "@/lib/api";
import { paginationSchema } from "@/lib/validation";

const levels = ["beginner", "intermediate", "advanced"] as const;

export async function GET(request: Request) {
  await connection();
  try {
    await connectToDatabase();
    const url = new URL(request.url);
    const { page, limit } = paginationSchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
    const level = url.searchParams.get("level");
    const category = url.searchParams.get("category");
    if (level && !levels.includes(level as (typeof levels)[number])) {
      return json({ error: { message: "Invalid course level." } }, 400);
    }

    const filter = {
      published: true,
      ...(level ? { level } : {}),
      ...(category ? { category: category.slice(0, 100) } : {}),
    };
    const [courses, total] = await Promise.all([
      Course.find(filter)
        .select("title slug description category level thumbnail instructor estimatedHours")
        .sort({ title: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Course.countDocuments(filter),
    ]);

    return json({
      data: courses.map((course) => ({
        id: course._id.toString(),
        title: course.title,
        slug: course.slug,
        description: course.description,
        category: course.category,
        level: course.level,
        thumbnail: course.thumbnail ?? null,
        instructor: course.instructor?.toString() ?? null,
        estimatedHours: course.estimatedHours,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
