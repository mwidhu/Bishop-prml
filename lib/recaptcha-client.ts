"use client";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

let scriptPromise: Promise<void> | null = null;

async function loadRecaptcha() {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey) throw new Error("reCAPTCHA is not configured for this site.");
  if (window.grecaptcha) return siteKey;

  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Could not load reCAPTCHA."));
      };
      document.head.appendChild(script);
    });
  }

  await scriptPromise;
  if (!window.grecaptcha) throw new Error("reCAPTCHA did not initialize.");
  return siteKey;
}

export async function executeRecaptcha(action: string) {
  const siteKey = await loadRecaptcha();
  const recaptcha = window.grecaptcha;
  if (!recaptcha) throw new Error("reCAPTCHA did not initialize.");

  await new Promise<void>((resolve) => recaptcha.ready(resolve));
  return recaptcha.execute(siteKey, { action });
}
