# Reddit Referral

This TanStack Start app uses Neon Managed Auth and Neon Postgres.

Source code, project history, and issue tracking are available in the
[GitHub repository](https://github.com/paulm29/reddit-referral).

## Contents

- [Local development](#local-development)
  - [Getting started](#getting-started)
  - [Local environment](#local-environment)
  - [Build and tests](#build-and-tests)
  - [Linting and formatting](#linting-and-formatting)
- [Deployment](#deployment)
  - [Netlify](#netlify)
    - [Project settings](#project-settings)
    - [Connect the repo](#connect-the-repo)
    - [Required environment variables](#required-environment-variables)
- [App guide](APP_GUIDE.md)
- [Demo files](#demo-files)
- [Learn more](#learn-more)

# Local development

## Getting started

```bash
pnpm install
pnpm dev
```

## Local environment

`neon init` / `neon deploy` write Neon variables to `.env.local`. Keep these
credentials out of version control. `.env.local` is ignored by Git; move the
generated Neon variables to `.env` for local development.
`VITE_NEON_AUTH_URL` must equal the public Auth base URL in `NEON_AUTH_BASE_URL`.
The development command loads `.env`, while Vite loads the public Vite variable
from `.env`.

Manage your Neon project, branches, and services in the [Neon Console](https://console.neon.tech/).

## Build and tests

```bash
pnpm build
pnpm test
```

## Linting and formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
pnpm lint
pnpm format
pnpm check
```

# Deployment

## Netlify

This app is configured to be built directly by Netlify when connected to GitHub.
Manage the site and its settings in the [Netlify dashboard](https://app.netlify.com/).

### Project settings

In the Netlify dashboard, set:

- Build command: `pnpm build`
- Publish directory: `dist/client`
- Node version: `22`

The repo includes the Netlify-compatible TanStack Start plugin in `vite.config.ts` and the deployment config in `netlify.toml`.

### Connect the repo

1. Log in to Netlify
2. Click Add new site → Import an existing project
3. Connect your GitHub repository
4. Keep the default build settings above
5. Deploy the site

Netlify will build and deploy the project from GitHub automatically on pushes to the selected branch.

### Required environment variables

In Netlify site settings, configure:

- `DATABASE_URL` as a server-only variable for pooled Postgres queries.
- `VITE_NEON_AUTH_URL` as the public Neon Auth base URL for the browser client.
- Any other required runtime variables, including those used by Sentry.

Do not expose `DATABASE_URL` or `DATABASE_URL_UNPOOLED` to client code. Use the
unpooled URL only for migrations and administrative operations. Keep secrets in
Netlify, not in the repository or GitHub Actions.

# Demo files

Files prefixed with `demo` can be safely deleted. They are there to provide a starting point for you to play around with the features you've installed.

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).
