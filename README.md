# Bishop PRML Academy

Next.js learning platform for AI literacy, pattern recognition and machine learning.

## Requirements and configuration

Node.js 20 or newer is required. Copy `.env.example` to `.env.local` for development and fill in the values locally; never commit populated environment files.

Required server environment variables:

- `MONGODB_URI`: MongoDB Atlas connection string.
- `MONGODB_DB`: database name (may be included in the URI path instead).
- `SESSION_SECRET`: random secret of at least 32 bytes. Generate with `openssl rand -base64 32`.
- `RECAPTCHA_SECRET_KEY`: classic reCAPTCHA v3 secret; server only.
- `RECAPTCHA_ALLOWED_HOSTNAMES`: comma-separated allowed hostnames, such as `example.org,www.example.org`.
- `RESEND_API_KEY`: server-only Resend API key.
- `EMAIL_FROM`: sender address verified with Resend, for example `Bishop PRML Academy <academy@example.org>`.
- `APP_URL`: absolute origin used to construct verification links (for example `https://bishop-prml.vercel.app`).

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
- Authentication: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`.
- Student data: `GET|POST /api/enrollments`, `GET|POST /api/progress`.
- Assessments: `GET /api/assessments/[id]`, `POST /api/assessments/[id]/submit`.

Collections are initialized by Mongoose schemas and indexes when models are first used: `users`, `email_verification_tokens` (one hashed token per user, TTL expiry), `courses`, `lessons`, `learning_paths`, `enrollments`, `progress`, `assessments`, `submissions`, `projects`, `certificates`, and the internal TTL-backed `rate_limits` collection.

## Deployment

The repository includes Vercel configuration. Import `mwidhu/Bishop-prml`, set the environment variables above, and deploy. Starter content is initialized after the first successful database connection in each server instance; you can also run `npm run seed` manually to trigger the same idempotent initialization.

## Current limitations

## Email verification

Registration creates an unverified student, stores only a SHA-256 hash of a
cryptographically random 30-minute verification token, and sends the link with
Resend. Set `RESEND_API_KEY`, a sender verified by Resend in `EMAIL_FROM`, and
the deployment's absolute URL in `APP_URL` for each Vercel environment.
`APP_URL` must be HTTPS outside local development. The browser only consumes
the token after the user presses the verification button; a GET request does
not verify it.

Verification tokens are single-use, with one active token per user and a TTL
index. The verify endpoint uses a MongoDB transaction. Existing Atlas
deployments create indexes through Mongoose model initialization; the database
user must have permission to create indexes. Existing users without
`emailVerified: true` must verify their address using the resend flow before
they can sign in or access protected student routes.

Resend the verification email at `POST /api/auth/resend-verification`; it
requires a fresh reCAPTCHA v3 token with the `resend_verification` action. The
response is intentionally generic so it does not reveal whether an address is
registered. Verification itself is `POST /api/auth/verify-email`.

The repository had no contact form or password-reset flow. Those features are
not represented as working endpoints.
