# Reddit Referral

This TanStack Start app uses Neon Managed Auth and Neon Postgres and is hosted
on Netlify.

Public site: [reddit-referral.netlify.app](https://reddit-referral.netlify.app)

The public `/referrals` page reads the Neon `public.referral` table through a
server function. Anyone who visits the page can see its referral codes.

Source code, project history, and issue tracking are available in the
[GitHub repository](https://github.com/paulm29/reddit-referral).

## Contents

- [Local development](#local-development)
  - [Getting started](#getting-started)
  - [Local environment](#local-environment)
  - [Build and tests](#build-and-tests)
  - [Linting and formatting](#linting-and-formatting)
- [Neon database setup](README-NEON.md)
- [Netlify deployment](README-NETLIFY.md)
- [TanStack app guide](README-TANSTACK.md)

## Local development

### Getting started

```bash
pnpm install
pnpm dev
```

### Local environment

Local development needs these values:

- `DATABASE_URL` is the pooled Postgres connection string used by server-side
  code. Treat it as a secret and never give it a `VITE_` prefix.
- `NEON_AUTH_BASE_URL` and `NEON_AUTH_JWKS_URL` are the active branch's server
  Auth URL and JWT key set URL. They are used to verify profile requests.
- `VITE_NEON_AUTH_URL` is the Auth base URL for the active Neon branch. Set it
  to the same URL as that branch's `NEON_AUTH_BASE_URL`. It is included in the
  browser bundle, so use the public URL, not a password or database connection
  string.

Neon CLI commands may write generated values to `.env.local`. This repository's
`pnpm dev` command explicitly loads `.env` before starting Vite. Copy
`DATABASE_URL`, `NEON_AUTH_BASE_URL`, and `NEON_AUTH_JWKS_URL` from `.env.local`
into `.env` in the repository root. Add `VITE_NEON_AUTH_URL` to `.env` with
the same value as the active branch's `NEON_AUTH_BASE_URL`. Then run
`pnpm dev`. Both files are ignored by Git; never commit them.

### Build and tests

```bash
pnpm build
pnpm test
```

### Linting and formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
pnpm lint
pnpm format
pnpm check
```
