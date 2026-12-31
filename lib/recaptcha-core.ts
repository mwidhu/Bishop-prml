export class RecaptchaError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 503,
  ) {
    super(message);
    this.name = "RecaptchaError";
  }
}

type RecaptchaResponse = {
  success: boolean;
  score?: number;
  action?: string;
  hostname?: string;
  challenge_ts?: string;
};

type RecaptchaConfig = {
  secret: string;
  allowedHostnames: string[];
  minimumScore: number;
};

export async function verifyRecaptchaToken(
  token: string,
  expectedAction: string,
  config: RecaptchaConfig,
) {
  if (!token || token.length > 8192) {
    throw new RecaptchaError("reCAPTCHA verification failed.", 400);
  }

  let response: Response;
  try {
    response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: config.secret,
        response: token,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new RecaptchaError("reCAPTCHA verification is unavailable.", 503);
  }

  if (!response.ok) {
    throw new RecaptchaError("reCAPTCHA verification is unavailable.", 503);
  }

  let result: RecaptchaResponse;
  try {
    result = (await response.json()) as RecaptchaResponse;
  } catch {
    throw new RecaptchaError("reCAPTCHA verification is unavailable.", 503);
  }

  const hostname = result.hostname?.toLowerCase();
  const challengeAge = result.challenge_ts
    ? Date.now() - Date.parse(result.challenge_ts)
    : Number.POSITIVE_INFINITY;

  if (
    !result.success ||
    !hostname ||
    !config.allowedHostnames.includes(hostname) ||
    result.action !== expectedAction ||
    typeof result.score !== "number" ||
    result.score < config.minimumScore ||
    !Number.isFinite(challengeAge) ||
    challengeAge < 0 ||
    challengeAge > 2 * 60 * 1000
  ) {
    throw new RecaptchaError("reCAPTCHA verification failed.", 400);
  }
}
