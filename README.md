# Bishop PRML Academy

Next.js learning platform for AI literacy, pattern recognition and machine learning.

## Requirements and configuration

Node.js 20 or newer is required. Copy `.env.example` to `.env.local` for development and fill in the values locally; never commit populated environment files.

Required server environment variables:

- `MONGODB_URI`: MongoDB Atlas connection string.
- `MONGODB_DB`: database name (may be included in the URI path instead).
- `AUTH_SECRET`: random secret of at least 32 bytes for Auth.js sessions. Generate with `openssl rand -base64 32`.
- `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`: Google OAuth client credentials.
- `RECAPTCHA_SECRET_KEY`: classic reCAPTCHA v3 secret; server only.
- `RECAPTCHA_ALLOWED_HOSTNAMES`: comma-separated allowed hostnames, such as `example.org,www.example.org`.
- `SESSION_SECRET`: random secret of at least 32 bytes used by existing password sessions. Keep the existing value configured during the migration so current sessions remain valid.
- `AUTH_URL`: canonical application URL (`http://localhost:3000` locally and `https://bishop-prml.vercel.app` in production).

Required browser-visible setting:

- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`: classic reCAPTCHA v3 site key. This key is public by design.

Optional:

- `MONGODB_USERNAME` and `MONGODB_PASSWORD`: database-user credentials when they are not embedded in `MONGODB_URI`; set both or neither.
- `RECAPTCHA_MIN_SCORE`: v3 score cutoff from `0` to `1`; defaults to `0.5`.
- `NEXT_PUBLIC_PRML_LAB_URL`: base URL for the separately deployed PRML Laboratory.

### Pesapal donations

The Support page accepts one-time, anonymous donations in UGX (UGX 5,000 to
UGX 100,000,000). Donations are separate from course enrollment; all courses
remain free.

Configure these server-only variables locally and in Vercel. Never use a
`NEXT_PUBLIC_` prefix for Pesapal credentials:

- `PESAPAL_ENV`: `sandbox` or `production`.
- `PESAPAL_CONSUMER_KEY` and `PESAPAL_CONSUMER_SECRET`: credentials for the
  selected Pesapal environment.
- `PESAPAL_IPN_ID`: IPN ID registered in that same environment.
- `PAYMENT_CURRENCY`: must be `UGX`.
- `APP_URL`: canonical public origin, without a trailing path (for example
  `https://bishop-prml.vercel.app` in production).

For sandbox testing:

1. Create a Pesapal developer/merchant account and obtain sandbox API
   credentials.
2. Deploy the application to a publicly reachable HTTPS URL or use a secure
   HTTPS tunnel for local testing.
3. Register `https://<your-public-host>/api/payments/pesapal/ipn` as a **GET**
   IPN URL in the Pesapal sandbox. Set `PESAPAL_IPN_ID` to the returned IPN ID.
   Register a separate URL and use the separately returned ID for production.
4. Set all variables in `.env.local` or the matching Vercel environment,
   select `PESAPAL_ENV=sandbox`, then restart or redeploy.
5. Open `/support`, enter an amount in the allowed range and at least one
   email address or phone number, then continue to Pesapal's hosted checkout.
   Complete a sandbox payment and return to `/support/result`.
6. Confirm the final status through the result page, `/api/admin/payments` as
   an administrator, or the MongoDB `payments` collection.

The server creates a pending record before checkout. The callback and IPN are
only signals: the application asks Pesapal for the transaction status and
checks the merchant reference, tracking ID, amount, and currency before
updating the record. Repeated notifications are safe; no donation grants
course access. Signed-in donors can see donations initiated while signed in
on their dashboard. Guest donations remain anonymous in the app.

For troubleshooting, confirm the registered IPN uses the exact public URL,
the HTTP method is GET, the IPN ID and credentials belong to the selected
environment, and `APP_URL` matches the deployed origin. The application does
not trust a browser return as proof of payment. If Pesapal is temporarily
unavailable, the receipt remains pending and can be refreshed later. Never
paste credentials or full payment account details into logs or support
requests.

To switch to production, complete Pesapal's production onboarding, replace
the sandbox credentials with production credentials, register the production
IPN URL and ID, set `PESAPAL_ENV=production`, and set `APP_URL` to the
production origin in Vercel's Production environment. Verify the selected
environment and IPN registration before accepting live donations.

Database configuration errors and connection failures return safe `503` API
responses with a diagnostic code. Server logs record only the MongoDB error
class, never connection strings or credentials.

Set these variables in Vercel Project Settings → Environment Variables for each deployment environment. Configure Atlas Network Access and database-user permissions for the deployment. Do not copy secret values into source control.

In Google Cloud Console, configure an OAuth 2.0 Web application client. Add
`https://bishop-prml.vercel.app/api/auth/callback/google` as an authorized
redirect URI and `http://localhost:3000/api/auth/callback/google` for local
development. Add the matching app origins as authorized JavaScript origins.

## Development and verification

```bash
npm install
npm run dev
npm run lint
npm run test
npx tsc --noEmit
npm run build
```

## Seed educational content

After a successful database connection, the app automatically upserts its
bundled courses, learning paths, introductory lessons and projects the first
time a database-backed request runs in a server instance. Existing records
aren't overwritten. This happens at runtime, not during the build.

To trigger the same idempotent initialization manually after configuring the
database, run:

```bash
npm run seed
```

The seed script uses stable slugs and `$setOnInsert`, so repeated runs do not
overwrite existing course content or user records.

## Implemented API

- Public catalog: `GET /api/courses`, `GET /api/courses/[slug]`, `GET /api/lessons/[slug]`, `GET /api/learning-paths`, `GET /api/projects`.
- Authentication: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, and Auth.js routes under `/api/auth/*` for Google OAuth.
- Student data: `GET|POST /api/enrollments`, `GET|POST /api/progress`, and assessments.
- Donations: `POST /api/payments/pesapal/create`, `GET /api/payments/pesapal/ipn`, `GET /api/payments/pesapal/callback`, `GET /api/payments/donation-result`, `GET /api/payments/mine` (signed-in donor), and `GET /api/admin/payments` (administrator).
- Assessments: `GET /api/assessments/[id]`, `POST /api/assessments/[id]/submit`.

Collections are initialized by Mongoose schemas and indexes when models are first used: `users`, `courses`, `lessons`, `learning_paths`, `enrollments`, `payments`, `progress`, `assessments`, `submissions`, `projects`, `certificates`, and the internal TTL-backed `rate_limits` collection. Google identities are stored as a unique provider subject on the existing user record; OAuth tokens are not stored. Payment records retain transaction-reconciliation fields, but not card data or full payment account details.

## Deployment

The repository includes Vercel configuration. Import `mwidhu/Bishop-prml`, set the environment variables above, and deploy. Starter content is initialized after the first successful database connection in each server instance; you can also run `npm run seed` manually to trigger the same idempotent initialization.

## Authentication and account recovery

Google sign-in uses Auth.js and requires Google's verified email claim.
Password registration and login remain available and continue to use
server-side reCAPTCHA. New password accounts remain unverified until the
student signs in with Google using the same email. For existing password
accounts, Google is linked only after the student first signs in with that
password; matching email alone never links accounts. Google OAuth users and
password users share the existing `users` collection, preserving enrollments,
progress, submissions, certificates, and roles.

Legacy users who already verified their email can continue using their
password. An unverified legacy user must sign in with the password and then
complete Google sign-in with the same verified email to activate the account.
Previously issued password-session cookies remain valid while the existing
`SESSION_SECRET` stays configured.

There is no self-service password-reset feature or contact form in this
application. Google sign-in can recover an account only after Google was
securely linked. A password-only user who has forgotten their password must
contact the Academy operator through an out-of-band support channel; after
regaining access, they can link Google for future recovery.

The old email-verification token collection and endpoints are no longer used.
Removing the Mongoose model does not drop the existing
`email_verification_tokens` collection or modify user records.
