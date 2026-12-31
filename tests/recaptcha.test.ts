import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  RecaptchaError,
  verifyRecaptchaToken,
} from "../lib/recaptcha-core";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function validResult(overrides: Record<string, unknown> = {}) {
  return {
    success: true,
    score: 0.9,
    action: "register",
    hostname: "academy.example.org",
    challenge_ts: new Date().toISOString(),
    ...overrides,
  };
}

function mockGoogleResponse(payload: unknown, status = 200) {
  globalThis.fetch = async (input, init) => {
    assert.equal(
      input,
      "https://www.google.com/recaptcha/api/siteverify",
    );
    assert.equal(init?.method, "POST");
    const body = new URLSearchParams(String(init?.body));
    assert.equal(body.get("secret"), "test-secret");
    assert.equal(body.get("response"), "test-token");
    return Response.json(payload, { status });
  };
}

const config = {
  secret: "test-secret",
  allowedHostnames: ["academy.example.org"],
  minimumScore: 0.5,
};

test("accepts successful v3 response with expected hostname, action and score", async () => {
  mockGoogleResponse(validResult());
  await verifyRecaptchaToken("test-token", "register", config);
});

test("rejects failed, mismatched and low-score v3 responses", async (t) => {
  const invalidResponses = [
    { success: false },
    validResult({ hostname: "attacker.example.org" }),
    validResult({ action: "login" }),
    validResult({ score: 0.49 }),
    validResult({ challenge_ts: new Date(Date.now() - 3 * 60 * 1000).toISOString() }),
  ];

  for (const [index, response] of invalidResponses.entries()) {
    await t.test(`invalid result ${index + 1}`, async () => {
      mockGoogleResponse(response);
      await assert.rejects(
        verifyRecaptchaToken("test-token", "register", config),
        (error: unknown) =>
          error instanceof RecaptchaError && error.status === 400,
      );
    });
  }
});

test("fails closed when Google's verification service is unavailable", async () => {
  globalThis.fetch = async () => {
    throw new Error("network unavailable");
  };

  await assert.rejects(
    verifyRecaptchaToken("test-token", "register", config),
    (error: unknown) => error instanceof RecaptchaError && error.status === 503,
  );
});

test("rejects malformed or unsuccessful Google responses", async () => {
  mockGoogleResponse({ success: true }, 200);
  await assert.rejects(
    verifyRecaptchaToken("test-token", "register", config),
    (error: unknown) => error instanceof RecaptchaError && error.status === 400,
  );

  mockGoogleResponse({}, 503);
  await assert.rejects(
    verifyRecaptchaToken("test-token", "register", config),
    (error: unknown) => error instanceof RecaptchaError && error.status === 503,
  );
});
