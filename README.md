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
- Assessments: `GET /api/assessments/[id]`, `POST /api/assessments/[id]/submit`.

Collections are initialized by Mongoose schemas and indexes when models are first used: `users`, `courses`, `lessons`, `learning_paths`, `enrollments`, `progress`, `assessments`, `submissions`, `projects`, `certificates`, and the internal TTL-backed `rate_limits` collection. Google identities are stored as a unique provider subject on the existing user record; OAuth tokens are not stored.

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
