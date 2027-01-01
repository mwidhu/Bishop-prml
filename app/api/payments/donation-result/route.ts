import { connection } from "next/server";
import { cookies } from "next/headers";
import { getDonationByReceiptToken, verifyDonationPayment, PesapalRequestError } from "@/lib/donation-service";
import { errorResponse, json } from "@/lib/api";
import { enforceRequestRateLimit } from "@/lib/security";

const receiptCookie = "bishop_donation_receipt";

export async function GET(request: Request) {
  await connection();
  try {
    await enforceRequestRateLimit(request, "donation-status", 20, 15 * 60 * 1000);
    const token = (await cookies()).get(receiptCookie)?.value;
    if (!token) {
      return json(
        { error: { message: "No donation receipt is available in this browser." } },
        404,
      );
    }

    let payment = await getDonationByReceiptToken(token);
    let verificationUnavailable = false;
    if (payment.status === "PENDING" && payment.orderTrackingId) {
      try {
        payment = await verifyDonationPayment({
          orderTrackingId: payment.orderTrackingId,
          merchantReference: payment.merchantReference,
        });
      } catch (error) {
        if (!(error instanceof PesapalRequestError)) throw error;
        verificationUnavailable = true;
      }
    }

    return json({
      data: {
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        createdAt: payment.createdAt,
        verificationUnavailable,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
