import "server-only";

import { Payment } from "@/lib/models";
import {
  hashDonationReceiptToken,
  matchesDonationReceiptToken,
} from "@/lib/payment-security";
import {
  canApplyDonationStatus,
  donationStatusFromPesapal,
  matchesPesapalDonation,
} from "@/lib/donation-core";
import { connectToDatabase } from "@/lib/mongodb";
import { ApiError } from "@/lib/security";
import { getPesapalTransactionStatus, PesapalRequestError } from "@/lib/pesapal";

export { PesapalRequestError };

export async function verifyDonationPayment({
  orderTrackingId,
  merchantReference,
}: {
  orderTrackingId: string;
  merchantReference: string;
}) {
  await connectToDatabase();
  const payment = await Payment.findOne({
    purpose: "donation",
    paymentProvider: "pesapal",
    merchantReference,
    orderTrackingId,
  }).lean();
  if (!payment) {
    throw new ApiError(404, "Donation payment could not be found.");
  }

  const transaction = await getPesapalTransactionStatus(orderTrackingId);
  if (!matchesPesapalDonation(payment, transaction)) {
    throw new ApiError(
      409,
      "The payment provider response did not match this donation.",
    );
  }

  const nextStatus = donationStatusFromPesapal(transaction.status_code);
  if (nextStatus === "PENDING" || !canApplyDonationStatus(payment.status, nextStatus)) {
    return payment;
  }

  const allowedCurrentStatuses =
    nextStatus === "COMPLETED"
      ? ["PENDING", "FAILED"]
      : nextStatus === "REVERSED"
        ? ["PENDING", "FAILED", "COMPLETED"]
        : ["PENDING"];

  await Payment.updateOne(
    {
      _id: payment._id,
      status: { $in: allowedCurrentStatuses },
    },
    {
      $set: {
        status: nextStatus,
        ...(nextStatus === "COMPLETED"
          ? {
              completedAt: payment.completedAt ?? new Date(),
              failureReason: null,
            }
          : {
              failureReason:
                nextStatus === "REVERSED"
                  ? "Payment was reversed by the provider."
                  : "Payment was not completed.",
            }),
        paymentMethod:
          typeof transaction.payment_method === "string"
            ? transaction.payment_method.slice(0, 80)
            : null,
        confirmationCode:
          typeof transaction.confirmation_code === "string"
            ? transaction.confirmation_code.slice(0, 120)
            : null,
      },
    },
  ).exec();

  const updatedPayment = await Payment.findById(payment._id).lean();
  if (!updatedPayment) {
    throw new ApiError(404, "Donation payment could not be found.");
  }
  return updatedPayment;
}

export async function getDonationByReceiptToken(token: string) {
  await connectToDatabase();
  const receiptHash = hashDonationReceiptToken(token);
  const payment = await Payment.findOne({
    purpose: "donation",
    receiptTokenHash: receiptHash,
  })
    .select("+receiptTokenHash")
    .lean();
  if (
    !payment ||
    !matchesDonationReceiptToken(token, payment.receiptTokenHash)
  ) {
    throw new ApiError(404, "Donation receipt could not be found.");
  }
  return payment;
}
