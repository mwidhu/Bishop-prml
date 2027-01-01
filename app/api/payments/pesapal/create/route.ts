import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { Payment } from "@/lib/models";
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from "@/lib/api";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser, enforceRequestRateLimit } from "@/lib/security";
import { donationSchema } from "@/lib/validation";
import {
  createDonationReceiptToken,
  hashDonationIdempotencyKey,
  hashDonationReceiptToken,
} from "@/lib/payment-security";
import {
  getPesapalConfig,
  submitPesapalOrder,
  type PesapalBillingAddress,
} from "@/lib/pesapal";

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function POST(request: Request) {
  await connection();
  try {
    assertSameOrigin(request);
    await enforceRequestRateLimit(request, "donation-create", 5, 60 * 60 * 1000);
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 16_384) {
      throw new ApiError(413, "Donation request is too large.");
    }
    const body = donationSchema.parse(await readJson(request));
    const config = getPesapalConfig();
    await connectToDatabase();

    const currentUser = await getCurrentUser();
    const userId =
      currentUser?.emailVerified === true ? currentUser.id : null;
    const idempotencyKeyHash = hashDonationIdempotencyKey(body.idempotencyKey);
    let payment = await Payment.findOne({ idempotencyKeyHash })
      .select("+idempotencyKeyHash +redirectUrl +submissionLeaseUntil")
      .lean();

    if (payment) {
      if (
        payment.amount !== body.amount ||
        (payment.userId && payment.userId.toString() !== userId)
      ) {
        throw new ApiError(
          409,
          "This checkout request was already used with different details.",
        );
      }
      if (payment.status === "PENDING" && payment.redirectUrl) {
        return json({ data: { redirectUrl: payment.redirectUrl } });
      }
      if (payment.orderTrackingId || !["PENDING", "FAILED"].includes(payment.status)) {
        throw new ApiError(
          409,
          "This donation request has already been submitted. Start a new donation to try again.",
        );
      }

      const leaseUntil = new Date(Date.now() + 30_000);
      const claimed = await Payment.updateOne(
        {
          _id: payment._id,
          status: { $in: ["PENDING", "FAILED"] },
          orderTrackingId: { $exists: false },
          $or: [
            { submissionLeaseUntil: null },
            { submissionLeaseUntil: { $exists: false } },
            { submissionLeaseUntil: { $lte: new Date() } },
          ],
        },
        {
          $set: {
            status: "PENDING",
            submissionLeaseUntil: leaseUntil,
            failureReason: null,
          },
        },
      ).exec();
      if (claimed.modifiedCount !== 1) {
        throw new ApiError(
          409,
          "Your donation checkout is being prepared. Please retry shortly.",
        );
      }
      payment = await Payment.findById(payment._id)
        .select("+idempotencyKeyHash +redirectUrl +submissionLeaseUntil")
        .lean();
      if (!payment) throw new ApiError(404, "Donation request could not be found.");
    } else {
      const merchantReference = `DON-${randomUUID()}`;
      const receiptToken = createDonationReceiptToken(merchantReference);
      const leaseUntil = new Date(Date.now() + 30_000);
      try {
        payment = await Payment.create({
          userId,
          purpose: "donation",
          merchantReference,
          idempotencyKeyHash,
          receiptTokenHash: hashDonationReceiptToken(receiptToken),
          amount: body.amount,
          currency: config.currency,
          paymentProvider: "pesapal",
          status: "PENDING",
          submissionLeaseUntil: leaseUntil,
        });
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          throw new ApiError(
            409,
            "Your donation checkout is being prepared. Please retry shortly.",
          );
        }
        throw error;
      }
    }

    const merchantReference = payment.merchantReference;
    const receiptToken = createDonationReceiptToken(merchantReference);
    const callbackUrl = new URL("/api/payments/pesapal/callback", config.appUrl);
    callbackUrl.searchParams.set("receipt", receiptToken);

    const billingAddress: PesapalBillingAddress = {
      country_code: "UG",
      ...(body.email ? { email_address: body.email } : {}),
      ...(body.phone ? { phone_number: body.phone } : {}),
      ...(body.firstName ? { first_name: body.firstName } : {}),
      ...(body.lastName ? { last_name: body.lastName } : {}),
    };

    try {
      const order = await submitPesapalOrder({
        merchantReference,
        amount: body.amount,
        description: "Bishop PRML Academy support donation",
        callbackUrl: callbackUrl.toString(),
        billingAddress,
      });
      const savedOrder = await Payment.updateOne(
        { _id: payment._id, status: "PENDING" },
        {
          $set: {
            orderTrackingId: order.orderTrackingId,
            redirectUrl: order.redirectUrl,
            submissionLeaseUntil: null,
          },
        },
      ).exec();
      if (savedOrder.modifiedCount !== 1) {
        throw new ApiError(
          503,
          "Checkout was created but could not be saved. Please retry the same request.",
        );
      }
      return json({ data: { redirectUrl: order.redirectUrl } }, 201);
    } catch (error) {
      await Payment.updateOne(
        { _id: payment._id, status: "PENDING", orderTrackingId: { $exists: false } },
        {
          $set: {
            status: "FAILED",
            failureReason: "Checkout could not be started.",
            submissionLeaseUntil: null,
          },
        },
      ).exec();
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
