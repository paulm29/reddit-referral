# Netlify deployment

The production site is [reddit-referral.netlify.app](https://reddit-referral.netlify.app).
Netlify builds this repository from GitHub and automatically deploys pushes to
the connected branch.

## Build settings

The project is configured with:

- Build command: `pnpm build`
- Publish directory: `dist/client`
- Node.js version: `22`

The Netlify-compatible TanStack Start adapter is in `vite.config.ts`; Netlify
settings are in `netlify.toml`.

## Production environment variables

In the Netlify dashboard, open **Project configuration → Environment
variables** and configure these values for the **Production** context:

- **`DATABASE_URL` — Functions scope:** Use the pooled Neon connection string;
  its hostname includes `-pooler`. Keep it server-only.
- **`VITE_NEON_AUTH_URL` — Builds scope:** Set it to the production branch's
  Neon Auth base URL.

Neon provides `NEON_AUTH_BASE_URL` for a branch. Set `VITE_NEON_AUTH_URL` to
that exact URL for the production branch; the app reads the `VITE_` variable
for its browser Auth client. This URL is public. Do not use a local or preview
branch's Auth URL in production. The app does not require a separate
`NEON_AUTH_BASE_URL` variable in Netlify.

Never expose `DATABASE_URL` to browser code or use `DATABASE_URL_UNPOOLED` for
application queries. If `VITE_NEON_AUTH_URL` is missing, pages still render,
but the home page shows a configuration warning and sign-in is unavailable.

## Deploying changes

Code pushes to the connected branch deploy automatically. After changing an
environment variable, go to **Deploys → Trigger deploy → Deploy project** so
the production build picks up the new value.
