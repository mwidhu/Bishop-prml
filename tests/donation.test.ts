import assert from "node:assert/strict";
import test from "node:test";
import {
  canApplyDonationStatus,
  donationStatusFromPesapal,
  isValidDonationAmount,
  matchesPesapalDonation,
} from "../lib/donation-core";
import { donationSchema } from "../lib/validation";

const payment = {
  merchantReference: "DON-00000000-0000-4000-8000-000000000000",
  orderTrackingId: "00000000-0000-4000-8000-000000000001",
  amount: 5_000,
  currency: "UGX",
};

test("donation amount boundaries are inclusive and whole-number only", () => {
  assert.equal(isValidDonationAmount(5_000, 5_000, 100_000_000), true);
  assert.equal(isValidDonationAmount(100_000_000, 5_000, 100_000_000), true);
  assert.equal(isValidDonationAmount(4_999, 5_000, 100_000_000), false);
  assert.equal(isValidDonationAmount(100_000_001, 5_000, 100_000_000), false);
  assert.equal(isValidDonationAmount(5_000.5, 5_000, 100_000_000), false);
});

test("Pesapal transaction reconciliation requires matching reference, tracking, amount and currency", () => {
  const transaction = {
    merchant_reference: payment.merchantReference,
    order_tracking_id: payment.orderTrackingId,
    amount: payment.amount,
    currency: "UGX",
    status_code: 1,
  };
  assert.equal(matchesPesapalDonation(payment, transaction), true);
  assert.equal(
    matchesPesapalDonation(payment, { ...transaction, amount: 5_001 }),
    false,
  );
  assert.equal(
    matchesPesapalDonation(payment, { ...transaction, currency: "USD" }),
    false,
  );
  assert.equal(
    matchesPesapalDonation(payment, { ...transaction, merchant_reference: "other" }),
    false,
  );
  assert.equal(
    matchesPesapalDonation(payment, { ...transaction, order_tracking_id: "other" }),
    false,
  );
});

test("Pesapal statuses map to safe payment states and reversed payments stay reversed", () => {
  assert.equal(donationStatusFromPesapal(0), "PENDING");
  assert.equal(donationStatusFromPesapal(1), "COMPLETED");
  assert.equal(donationStatusFromPesapal(2), "FAILED");
  assert.equal(donationStatusFromPesapal(3), "REVERSED");
  assert.equal(donationStatusFromPesapal(99), "PENDING");
  assert.equal(canApplyDonationStatus("COMPLETED", "FAILED"), false);
  assert.equal(canApplyDonationStatus("COMPLETED", "REVERSED"), true);
  assert.equal(canApplyDonationStatus("REVERSED", "COMPLETED"), false);
});

test("donation requests require a valid amount, idempotency key and contact method", () => {
  const request = {
    amount: 5_000,
    idempotencyKey: "00000000-0000-4000-8000-000000000002",
    email: "donor@example.org",
  };
  assert.equal(donationSchema.safeParse(request).success, true);
  assert.equal(
    donationSchema.safeParse({ ...request, amount: 4_999 }).success,
    false,
  );
  assert.equal(
    donationSchema.safeParse({
      amount: 5_000,
      idempotencyKey: request.idempotencyKey,
    }).success,
    false,
  );
});
