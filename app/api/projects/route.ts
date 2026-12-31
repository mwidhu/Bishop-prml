import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/lib/models";
import { errorResponse, json } from "@/lib/api";
import { paginationSchema } from "@/lib/validation";

export async function GET(request: Request) {
  await connection();
  try {
    await connectToDatabase();
    const url = new URL(request.url);
    const { page, limit } = paginationSchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
    const [projects, total] = await Promise.all([
      Project.find({ published: true })
        .select("title slug description difficulty category instructions labUrl")
        .sort({ title: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Project.countDocuments({ published: true }),
    ]);
    return json({
      data: projects.map((project) => ({
        id: project._id.toString(),
        title: project.title,
        slug: project.slug,
        description: project.description,
        difficulty: project.difficulty,
        category: project.category,
        instructions: project.instructions,
        labUrl: project.labUrl,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
