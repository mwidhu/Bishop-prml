import assert from "node:assert/strict";
import test from "node:test";
import {
  buildVerificationUrl,
  createVerificationToken,
  EMAIL_VERIFICATION_TTL_MS,
  hashVerificationToken,
  isVerificationTokenFormat,
  renderVerificationEmail,
  verifyEmailTokenWithStore,
} from "../lib/email-verification-core";

test("verification tokens are random, URL-safe, hashed, and expire after 30 minutes", () => {
  const now = new Date("2026-01-01T00:00:00.000Z");
  const first = createVerificationToken(now);
  const second = createVerificationToken(now);

  assert.equal(first.token.length, 43);
  assert.equal(isVerificationTokenFormat(first.token), true);
  assert.notEqual(first.token, first.tokenHash);
  assert.equal(first.tokenHash, hashVerificationToken(first.token));
  assert.notEqual(first.tokenHash, second.tokenHash);
  assert.equal(first.expiresAt.getTime() - now.getTime(), EMAIL_VERIFICATION_TTL_MS);
  assert.equal(first.createdAt, now);
});

test("verification uses the hashed token and allows a token to be consumed once", async () => {
  const { token, tokenHash, expiresAt } = createVerificationToken();
  const stored = new Map([[tokenHash, expiresAt]]);
  const consume = async (hash: string, now: Date) => {
    const expiration = stored.get(hash);
    if (!expiration || expiration <= now) return false;
    stored.delete(hash);
    return true;
  };

  assert.equal(
    await verifyEmailTokenWithStore(token, async (hash, now) => {
      assert.equal(hash, tokenHash);
      return consume(hash, now);
    }),
    true,
  );
  assert.equal(await verifyEmailTokenWithStore(token, consume), false);
});

test("verification rejects malformed and expired tokens without consuming them", async () => {
  let consumeCalls = 0;
  const consume = async () => {
    consumeCalls += 1;
    return false;
  };
  const expiredToken = createVerificationToken(
    new Date(Date.now() - EMAIL_VERIFICATION_TTL_MS - 1),
  );

  assert.equal(await verifyEmailTokenWithStore("not-a-token", consume), false);
  assert.equal(await verifyEmailTokenWithStore(expiredToken.token, consume), false);
  assert.equal(consumeCalls, 1);
});

test("verification URLs use APP_URL and reject insecure remote origins", () => {
  const link = new URL(
    buildVerificationUrl("a".repeat(43), "https://academy.example.org"),
  );
  assert.equal(link.origin, "https://academy.example.org");
  assert.equal(link.pathname, "/verify-email");
  assert.equal(link.searchParams.get("token"), "a".repeat(43));

  assert.equal(
    new URL(buildVerificationUrl("a".repeat(43), "http://localhost:3000")).origin,
    "http://localhost:3000",
  );
  assert.throws(() => buildVerificationUrl("token", "http://academy.example.org"));
});

test("verification email template escapes student-provided names", () => {
  const email = renderVerificationEmail(
    "<Ada & Grace>",
    "https://academy.example.org/verify-email?token=abc",
  );
  assert.match(email.subject, /Bishop PRML Academy/);
  assert.match(email.html, /&lt;Ada &amp; Grace&gt;/);
  assert.doesNotMatch(email.html, /<Ada & Grace>/);
  assert.match(email.text, /expires in 30 minutes/);
});
