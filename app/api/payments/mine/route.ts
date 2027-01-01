import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Payment } from "@/lib/models";
import { errorResponse, json } from "@/lib/api";
import { requireUser } from "@/lib/security";
import { paginationSchema } from "@/lib/validation";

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
    const filter = { userId: user.id, purpose: "donation" };
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .select("merchantReference amount currency status paymentMethod createdAt completedAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Payment.countDocuments(filter),
    ]);

    return json({
      data: payments.map((payment) => ({
        id: payment._id.toString(),
        merchantReference: payment.merchantReference,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
