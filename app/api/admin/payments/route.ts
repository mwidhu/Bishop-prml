import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Payment, User } from "@/lib/models";
import { errorResponse, json } from "@/lib/api";
import { requireRole } from "@/lib/security";
import { paginationSchema } from "@/lib/validation";

export async function GET(request: Request) {
  await connection();
  try {
    await requireRole(["admin"]);
    await connectToDatabase();
    const url = new URL(request.url);
    const { page, limit } = paginationSchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
    const filter = { purpose: "donation" };
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .select("userId merchantReference orderTrackingId amount currency paymentMethod status createdAt completedAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Payment.countDocuments(filter),
    ]);
    const userIds = payments.flatMap((payment) => (payment.userId ? [payment.userId] : []));
    const users = await User.find({ _id: { $in: userIds } })
      .select("name email")
      .lean();
    const usersById = new Map(
      users.map((user) => [user._id.toString(), { name: user.name, email: user.email }]),
    );

    return json({
      data: payments.map((payment) => ({
        id: payment._id.toString(),
        donor: payment.userId
          ? usersById.get(payment.userId.toString()) ?? { name: "Account donor", email: "" }
          : { name: "Guest donor", email: "" },
        merchantReference: payment.merchantReference,
        orderTrackingId: payment.orderTrackingId ?? null,
        amount: payment.amount,
        currency: payment.currency,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
