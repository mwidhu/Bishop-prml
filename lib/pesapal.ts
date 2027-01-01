import "server-only";

import type { PesapalTransactionStatus } from "@/lib/donation-core";

type PesapalEnvironment = "sandbox" | "production";

type PesapalConfig = {
  baseUrl: string;
  environment: PesapalEnvironment;
  consumerKey: string;
  consumerSecret: string;
  ipnId: string;
  currency: "UGX";
  appUrl: URL;
};

type PesapalEnvelope = {
  status?: unknown;
  error?: unknown;
  [key: string]: unknown;
};

type TokenResponse = PesapalEnvelope & {
  token?: unknown;
  expiryDate?: unknown;
};

type OrderResponse = PesapalEnvelope & {
  order_tracking_id?: unknown;
  merchant_reference?: unknown;
  redirect_url?: unknown;
};

export type PesapalBillingAddress = {
  email_address?: string;
  phone_number?: string;
  country_code: "UG";
  first_name?: string;
  last_name?: string;
};

export class PesapalConfigurationError extends Error {
  constructor() {
    super("Pesapal payment configuration is incomplete or invalid.");
    this.name = "PesapalConfigurationError";
  }
}

export class PesapalRequestError extends Error {
  constructor() {
    super("Pesapal could not process the payment request.");
    this.name = "PesapalRequestError";
  }
}

let cachedToken: { value: string; refreshAt: number } | null = null;
let tokenRequest: Promise<string> | null = null;

export function getPesapalConfig(): PesapalConfig {
  const environment = process.env.PESAPAL_ENV;
  const consumerKey = process.env.PESAPAL_CONSUMER_KEY?.trim();
  const consumerSecret = process.env.PESAPAL_CONSUMER_SECRET?.trim();
  const ipnId = process.env.PESAPAL_IPN_ID?.trim();
  const currency = process.env.PAYMENT_CURRENCY?.trim().toUpperCase();
  const appUrlValue = process.env.APP_URL?.trim();

  if (
    (environment !== "sandbox" && environment !== "production") ||
    !consumerKey ||
    !consumerSecret ||
    !ipnId ||
    currency !== "UGX" ||
    !appUrlValue
  ) {
    throw new PesapalConfigurationError();
  }

  let appUrl: URL;
  try {
    appUrl = new URL(appUrlValue);
  } catch {
    throw new PesapalConfigurationError();
  }
  if (
    !["http:", "https:"].includes(appUrl.protocol) ||
    appUrl.pathname !== "/" ||
    appUrl.search ||
    appUrl.hash ||
    (process.env.NODE_ENV === "production" && appUrl.protocol !== "https:")
  ) {
    throw new PesapalConfigurationError();
  }

  const baseUrl =
    environment === "sandbox"
      ? "https://cybqa.pesapal.com/pesapalv3"
      : "https://pay.pesapal.com/v3";

  return {
    baseUrl,
    environment,
    consumerKey,
    consumerSecret,
    ipnId,
    currency: "UGX",
    appUrl,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function requestJson<T extends PesapalEnvelope>(
  config: PesapalConfig,
  path: string,
  options: {
    method: "GET" | "POST";
    token?: string;
    body?: unknown;
  },
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}${path}`, {
      method: options.method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(options.token
          ? { Authorization: `Bearer ${options.token}` }
          : {}),
      },
      ...(options.body === undefined
        ? {}
        : { body: JSON.stringify(options.body) }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new PesapalRequestError();
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new PesapalRequestError();
  }
  if (
    !response.ok ||
    !isRecord(payload) ||
    payload.status !== "200" ||
    (payload.error !== null && payload.error !== undefined)
  ) {
    throw new PesapalRequestError();
  }
  return payload as T;
}

async function requestToken(config: PesapalConfig) {
  const response = await requestJson<TokenResponse>(
    config,
    "/api/Auth/RequestToken",
    {
      method: "POST",
      body: {
        consumer_key: config.consumerKey,
        consumer_secret: config.consumerSecret,
      },
    },
  );
  if (typeof response.token !== "string" || typeof response.expiryDate !== "string") {
    throw new PesapalRequestError();
  }
  const expiry = Date.parse(response.expiryDate);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) {
    throw new PesapalRequestError();
  }
  cachedToken = {
    value: response.token,
    refreshAt: Math.max(Date.now(), expiry - 60_000),
  };
  return response.token;
}

async function getAccessToken(config: PesapalConfig) {
  if (cachedToken && Date.now() < cachedToken.refreshAt) {
    return cachedToken.value;
  }
  if (!tokenRequest) {
    tokenRequest = requestToken(config).finally(() => {
      tokenRequest = null;
    });
  }
  return tokenRequest;
}

export async function submitPesapalOrder({
  merchantReference,
  amount,
  description,
  callbackUrl,
  billingAddress,
}: {
  merchantReference: string;
  amount: number;
  description: string;
  callbackUrl: string;
  billingAddress: PesapalBillingAddress;
}) {
  const config = getPesapalConfig();
  const token = await getAccessToken(config);
  const response = await requestJson<OrderResponse>(
    config,
    "/api/Transactions/SubmitOrderRequest",
    {
      method: "POST",
      token,
      body: {
        id: merchantReference,
        currency: config.currency,
        amount,
        description,
        callback_url: callbackUrl,
        notification_id: config.ipnId,
        billing_address: billingAddress,
        redirect_mode: "TOP_WINDOW",
      },
    },
  );
  if (
    typeof response.order_tracking_id !== "string" ||
    !response.order_tracking_id ||
    response.merchant_reference !== merchantReference ||
    typeof response.redirect_url !== "string"
  ) {
    throw new PesapalRequestError();
  }

  let redirectUrl: URL;
  try {
    redirectUrl = new URL(response.redirect_url);
  } catch {
    throw new PesapalRequestError();
  }
  const expectedHost =
    config.environment === "sandbox" ? "cybqa.pesapal.com" : "pay.pesapal.com";
  if (redirectUrl.protocol !== "https:" || redirectUrl.hostname !== expectedHost) {
    throw new PesapalRequestError();
  }

  return {
    orderTrackingId: response.order_tracking_id,
    redirectUrl: redirectUrl.toString(),
  };
}

export async function getPesapalTransactionStatus(orderTrackingId: string) {
  const config = getPesapalConfig();
  const token = await getAccessToken(config);
  const query = new URLSearchParams({ orderTrackingId });
  const response = await requestJson<PesapalEnvelope & PesapalTransactionStatus>(
    config,
    `/api/Transactions/GetTransactionStatus?${query.toString()}`,
    { method: "GET", token },
  );
  if (
    typeof response.order_tracking_id !== "string" ||
    typeof response.merchant_reference !== "string" ||
    typeof response.amount !== "number" ||
    typeof response.currency !== "string" ||
    typeof response.status_code !== "number"
  ) {
    throw new PesapalRequestError();
  }
  return response;
}
