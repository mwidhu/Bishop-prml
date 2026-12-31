# Bishop PRML Academy

Bishop PRML Academy is a Next.js application for interactive pattern recognition and machine learning education.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

`NEXT_PUBLIC_PRML_LAB_URL` is optional and identifies the independently deployed Bishop PRML Laboratory.

## Production build

```bash
npm run lint
npm run build
npm run start
```

The application requires Node.js 20 or newer.

## Deploy

The repository includes `vercel.json` and is ready for Vercel deployment:

1. Import `mwidhu/Bishop-prml` into Vercel.
2. Leave the framework preset as Next.js.
3. Optionally set `NEXT_PUBLIC_PRML_LAB_URL`.
4. Deploy the `main` branch.
