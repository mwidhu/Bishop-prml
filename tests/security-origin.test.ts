import assert from "node:assert/strict";
import test from "node:test";
import { isSameOriginRequest } from "../lib/security-origin";

test("accepts the public Host when the request URL is internal", () => {
  const request = new Request("https://internal.vercel.invalid/api/auth/login", {
    method: "POST",
    headers: {
      origin: "https://bishop-prml.vercel.app",
      host: "bishop-prml.vercel.app",
      "x-forwarded-host": "bishop-prml.vercel.app",
      "x-forwarded-proto": "https",
    },
  });

  assert.equal(isSameOriginRequest(request), true);
});

test("prefers the incoming Host over a forwarded deployment alias", () => {
  const request = new Request("https://internal.vercel.invalid/api/auth/login", {
    method: "POST",
    headers: {
      origin: "https://bishop-prml.vercel.app",
      host: "bishop-prml.vercel.app",
      "x-forwarded-host": "bishop-prml-git-main-mwidhu.vercel.app",
      "x-forwarded-proto": "https",
    },
  });

  assert.equal(isSameOriginRequest(request), true);
});

test("uses a same-origin referrer when Origin is omitted", () => {
  const request = new Request("https://internal.vercel.invalid/api/auth/resend-verification", {
    method: "POST",
    headers: {
      referer: "https://bishop-prml.vercel.app/verify-email",
      "x-forwarded-host": "bishop-prml.vercel.app",
      "x-forwarded-proto": "https",
    },
  });

  assert.equal(isSameOriginRequest(request), true);
});

test("rejects cross-origin, missing-origin, and ambiguous forwarded headers", () => {
  const requestWith = (headers: HeadersInit) =>
    new Request("https://bishop-prml.vercel.app/api/auth/login", {
      method: "POST",
      headers,
    });

  assert.equal(
    isSameOriginRequest(
      requestWith({
        origin: "https://attacker.example",
        host: "bishop-prml.vercel.app",
      }),
    ),
    false,
  );
  assert.equal(
    isSameOriginRequest(requestWith({ host: "bishop-prml.vercel.app" })),
    false,
  );
  assert.equal(
    isSameOriginRequest(
      requestWith({
        referer: "https://attacker.example",
        host: "bishop-prml.vercel.app",
      }),
    ),
    false,
  );
  assert.equal(
    isSameOriginRequest(
      requestWith({
        origin: "https://bishop-prml.vercel.app",
        host: "internal.vercel.invalid",
        "x-forwarded-host": "bishop-prml.vercel.app, attacker.example",
      }),
    ),
    false,
  );
});
