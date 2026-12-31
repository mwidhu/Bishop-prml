import { assertSameOrigin, clearSession } from "@/lib/security";
import { errorResponse, json } from "@/lib/api";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await clearSession();
    return json({ data: { loggedOut: true } });
  } catch (error) {
    return errorResponse(error);
  }
}
