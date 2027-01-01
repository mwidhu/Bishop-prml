export type DonationPaymentStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "REVERSED";

export const DONATION_MIN_AMOUNT = 5_000;
export const DONATION_MAX_AMOUNT = 100_000_000;

export type PesapalTransactionStatus = {
  amount: number;
  currency: string;
  order_tracking_id: string;
  merchant_reference: string;
  status_code: number;
  payment_status_description?: string;
  confirmation_code?: string | null;
  payment_method?: string | null;
  description?: string | null;
  status?: string;
  error?: unknown;
};

export function donationStatusFromPesapal(
  statusCode: number,
): DonationPaymentStatus {
  switch (statusCode) {
    case 1:
      return "COMPLETED";
    case 2:
      return "FAILED";
    case 3:
      return "REVERSED";
    default:
      return "PENDING";
  }
}

export function matchesPesapalDonation(
  payment: {
    merchantReference: string;
    orderTrackingId: string;
    amount: number;
    currency: string;
  },
  transaction: PesapalTransactionStatus,
) {
  return (
    transaction.merchant_reference === payment.merchantReference &&
    transaction.order_tracking_id === payment.orderTrackingId &&
    Number.isFinite(transaction.amount) &&
    transaction.amount === payment.amount &&
    transaction.currency?.toUpperCase() === payment.currency
  );
}

export function canApplyDonationStatus(
  current: DonationPaymentStatus,
  next: DonationPaymentStatus,
) {
  if (current === "REVERSED") return next === "REVERSED";
  if (current === "COMPLETED") {
    return next === "COMPLETED" || next === "REVERSED";
  }
  if (current === "FAILED") {
    return next === "FAILED" || next === "COMPLETED" || next === "REVERSED";
  }
  return true;
}

export function isValidDonationAmount(
  amount: number,
  minimum: number,
  maximum: number,
) {
  return (
    Number.isSafeInteger(amount) &&
    amount >= minimum &&
    amount <= maximum
  );
}
