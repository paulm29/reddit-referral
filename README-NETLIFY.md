# Netlify deployment

** Important: avoid deployments where possible as chew through credits: https://app.netlify.com/projects/reddit-referral/deploys **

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
- **`NEON_AUTH_BASE_URL` — Functions scope:** Set it to the production branch's
  Neon Auth base URL. The server uses its origin to validate JWT issuers.
- **`NEON_AUTH_JWKS_URL` — Functions scope:** Set it to the production branch's
  Neon Auth JWKS endpoint. The server uses it to verify profile requests.
- **`VITE_NEON_AUTH_URL` — Builds scope:** Set it to the production branch's
  Neon Auth base URL.

Neon provides the Auth base URL and JWKS endpoint for each branch. Set all
three Auth variables to the production branch values. `VITE_NEON_AUTH_URL` is
public and used by the browser; `NEON_AUTH_BASE_URL` and
`NEON_AUTH_JWKS_URL` are server-only. Do not use local or preview branch Auth
values in production.

Never expose `DATABASE_URL` to browser code or use `DATABASE_URL_UNPOOLED` for
application queries. If `VITE_NEON_AUTH_URL` is missing, pages still render,
but the home page shows a configuration warning and sign-in is unavailable.

## Deploying changes

Code pushes to the connected branch deploy automatically. After changing an
environment variable, go to **Deploys → Trigger deploy → Deploy project** so
the production build picks up the new value.
