import { connection } from "next/server";
import { errorResponse, json } from "@/lib/api";
import { getCurrentUser } from "@/lib/security";

export async function GET() {
  await connection();
  try {
    return json({ data: { user: await getCurrentUser() } });
  } catch (error) {
    return errorResponse(error);
  }
}
