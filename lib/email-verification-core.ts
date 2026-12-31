import { createHash, randomBytes } from "node:crypto";

export const EMAIL_VERIFICATION_TTL_MS = 30 * 60 * 1000;

export function createVerificationToken(now = new Date()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashVerificationToken(token),
    expiresAt: new Date(now.getTime() + EMAIL_VERIFICATION_TTL_MS),
    createdAt: now,
  };
}

export function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function isVerificationTokenFormat(token: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

export async function verifyEmailTokenWithStore(
  token: string,
  consumeAndVerify: (tokenHash: string, now: Date) => Promise<boolean>,
  now = new Date(),
) {
  if (!isVerificationTokenFormat(token)) return false;
  return consumeAndVerify(hashVerificationToken(token), now);
}

export function buildVerificationUrl(token: string, appUrl: string) {
  let base: URL;
  try {
    base = new URL(appUrl);
  } catch {
    throw new Error("APP_URL must be a valid absolute URL.");
  }

  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if (
    (base.protocol !== "https:" && !(isLocal && base.protocol === "http:")) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error("APP_URL must use HTTPS except for local development.");
  }

  const verificationUrl = new URL("/verify-email", base.origin);
  verificationUrl.searchParams.set("token", token);
  return verificationUrl.toString();
}

export function renderVerificationEmail(firstName: string, verificationUrl: string) {
  const safeName = escapeHtml(firstName);
  const safeUrl = escapeHtml(verificationUrl);

  return {
    subject: "Verify your Bishop PRML Academy email",
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f4f6f9;color:#18233a;font-family:Arial,Helvetica,sans-serif">
    <div style="max-width:600px;margin:32px auto;padding:0 16px">
      <div style="padding:28px 32px;background:#090f1d;color:#edf2ff">
        <p style="margin:0;color:#91b5ff;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Bishop PRML Academy</p>
        <h1 style="margin:24px 0 0;font-size:27px;line-height:1.2">Your learning journey starts here.</h1>
      </div>
      <div style="padding:32px;background:#ffffff">
        <p style="font-size:16px">Hello ${safeName},</p>
        <p style="color:#53627a;line-height:1.7">Please verify your email address to activate your Bishop PRML Academy account and continue learning.</p>
        <p style="margin:28px 0">
          <a href="${safeUrl}" style="display:inline-block;padding:14px 22px;background:#315ecb;color:#ffffff;text-decoration:none;font-weight:bold">Verify my email</a>
        </p>
        <p style="color:#68738a;font-size:13px;line-height:1.7">This link expires in 30 minutes. If the button does not work, copy and paste this address into your browser:</p>
        <p style="overflow-wrap:anywhere;color:#315ecb;font-size:13px;line-height:1.6"><a href="${safeUrl}" style="color:#315ecb">${safeUrl}</a></p>
        <p style="margin-top:28px;padding-top:20px;border-top:1px solid #dfe4ec;color:#68738a;font-size:12px;line-height:1.7">If you did not create an account, you can ignore this email. No account access will be granted unless the address is verified.</p>
      </div>
      <p style="padding:0 20px;color:#8892a2;font-size:11px;line-height:1.6;text-align:center">Bishop PRML Academy · Understand the technology. Question its decisions. Shape its future.</p>
    </div>
  </body>
</html>`,
    text: `Bishop PRML Academy\n\nHello ${firstName},\n\nVerify your email address to activate your account:\n${verificationUrl}\n\nThis link expires in 30 minutes. If you did not create an account, ignore this email.`,
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}
