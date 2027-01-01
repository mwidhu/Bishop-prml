import { connection, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Payment } from "@/lib/models";
import { getPesapalConfig, PesapalRequestError } from "@/lib/pesapal";
import { verifyDonationPayment } from "@/lib/donation-service";
import { matchesDonationReceiptToken } from "@/lib/payment-security";

const receiptCookie = "bishop_donation_receipt";

function resultRedirect(receiptToken?: string) {
  const config = getPesapalConfig();
  const response = NextResponse.redirect(
    new URL("/support/result", config.appUrl),
    303,
  );
  if (receiptToken) {
    response.cookies.set(receiptCookie, receiptToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/payments",
      maxAge: 60 * 60 * 24,
    });
  }
  return response;
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const receiptToken = url.searchParams.get("receipt") ?? "";
  const orderTrackingId = url.searchParams.get("OrderTrackingId") ?? "";
  const merchantReference = url.searchParams.get("OrderMerchantReference") ?? "";
  const notificationType = url.searchParams.get("OrderNotificationType");

  if (
    !receiptToken ||
    !/^[a-f\d-]{36}$/i.test(orderTrackingId) ||
    !/^DON-[a-f\d-]{36}$/i.test(merchantReference) ||
    (notificationType && notificationType !== "CALLBACKURL")
  ) {
    return resultRedirect();
  }

  await connectToDatabase();
  const payment = await Payment.findOne({
    purpose: "donation",
    merchantReference,
    orderTrackingId,
  })
    .select("+receiptTokenHash")
    .lean();
  if (
    !payment ||
    !matchesDonationReceiptToken(receiptToken, payment.receiptTokenHash)
  ) {
    return resultRedirect();
  }

  try {
    await verifyDonationPayment({ orderTrackingId, merchantReference });
  } catch (error) {
    if (!(error instanceof PesapalRequestError)) throw error;
  }
  return resultRedirect(receiptToken);
}
