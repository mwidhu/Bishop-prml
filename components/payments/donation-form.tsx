"use client";

import { FormEvent, useRef, useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import {
  DONATION_MAX_AMOUNT,
  DONATION_MIN_AMOUNT,
} from "@/lib/donation-core";

type CreateDonationResult = {
  data?: { redirectUrl?: string };
  error?: { message?: string };
};

const money = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});

export function DonationForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const idempotencyKey = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const formData = new FormData(event.currentTarget);
      const amount = Number(formData.get("amount"));
      if (
        !Number.isSafeInteger(amount) ||
        amount < DONATION_MIN_AMOUNT ||
        amount > DONATION_MAX_AMOUNT
      ) {
        setError("Enter a whole-UGX amount from UGX 5,000 to UGX 100,000,000.");
        return;
      }
      idempotencyKey.current ??= crypto.randomUUID();

      const response = await fetch("/api/payments/pesapal/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          amount,
          idempotencyKey: idempotencyKey.current,
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          email: formData.get("email"),
          phone: formData.get("phone"),
        }),
      });
      const result = (await response.json()) as CreateDonationResult;
      if (!response.ok || !result.data?.redirectUrl) {
        throw new Error(
          result.error?.message ?? "Secure checkout could not be started.",
        );
      }

      const checkout = new URL(result.data.redirectUrl);
      if (
        checkout.protocol !== "https:" ||
        !["cybqa.pesapal.com", "pay.pesapal.com"].includes(checkout.hostname)
      ) {
        throw new Error("The checkout destination could not be verified.");
      }
      window.location.assign(checkout.toString());
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Secure checkout could not be started. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="donation-form"
      onSubmit={submit}
      onChange={() => {
        idempotencyKey.current = null;
      }}
    >
      <div className="donation-amount-label">
        <label htmlFor="donation-amount">Your one-time gift</label>
        <span>UGX</span>
      </div>
      <input
        id="donation-amount"
        name="amount"
        type="number"
        min={DONATION_MIN_AMOUNT}
        max={DONATION_MAX_AMOUNT}
        step={1}
        placeholder="5,000"
        inputMode="numeric"
        disabled={busy}
        required
      />
      <p className="donation-amount-hint">
        Minimum {money.format(DONATION_MIN_AMOUNT)} · Maximum {money.format(DONATION_MAX_AMOUNT)}
      </p>

      <div className="donation-contact-heading">
        <h3>Checkout contact</h3>
        <span>No Academy account needed</span>
      </div>
      <div className="donation-name-fields">
        <label>
          First name <span>Optional</span>
          <input name="firstName" autoComplete="given-name" maxLength={80} disabled={busy} />
        </label>
        <label>
          Last name <span>Optional</span>
          <input name="lastName" autoComplete="family-name" maxLength={80} disabled={busy} />
        </label>
      </div>
      <label>
        Email address <span>Optional if you provide a phone number</span>
        <input name="email" type="email" autoComplete="email" maxLength={254} disabled={busy} />
      </label>
      <label>
        Phone number <span>Provide an email or phone for Pesapal checkout</span>
        <input name="phone" type="tel" autoComplete="tel" maxLength={30} disabled={busy} />
      </label>

      {error && <p className="form-message" role="alert">{error}</p>}
      <button className="primary-button donation-submit" type="submit" disabled={busy}>
        {busy ? "Preparing secure checkout…" : "Continue to Pesapal"}
        {!busy && <ArrowRight size={17} aria-hidden="true" />}
      </button>
      <p className="donation-security-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>
          Payment details are entered with Pesapal. The Academy does not store
          card details or your checkout contact fields.
        </span>
      </p>
    </form>
  );
}
