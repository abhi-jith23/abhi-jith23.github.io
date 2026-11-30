# Personal Webpage

This repository contains Abhijith Senthilkumar's portfolio and a small Express REST API. The website remains the original HTML, CSS, and vanilla JavaScript page; the Node application serves a byte-for-byte copy of its public files from `dist/public`.

Production remains on GitHub Pages at <https://asenthilkumar.com>. This migration work is intended for a separate development environment and has not changed Pages, DNS, or production hosting.

## Runtime and structure

- Node.js 24 LTS, npm, TypeScript, and Express 5.
- `src/server/app.ts` creates the Express app without starting a listener.
- `src/server/server.ts` starts the HTTP server using `HOST` and `PORT` and handles SIGINT/SIGTERM.
- `src/server/routes/` contains the `/api/v1` REST endpoints; `middleware/`, `config/`, and `utils/` contain shared error handling, validated runtime configuration, and logging.
- `scripts/build-frontend.mjs` copies the explicit public allowlist into `dist/public` and compares each copy's SHA-256 hash with its source.
- `scripts/write-build-metadata.mjs` writes private build metadata to `dist/build-info.json`; it is not served publicly.
- `index.html`, `fonts/`, `img/`, `resume.pdf`, and `CNAME` stay in their original locations. The build serves the first four from `dist/public`; it intentionally does not copy `CNAME`.

`dist/`, `node_modules/`, environment files, local drafts, and reports are generated or local-only and are excluded from Git. The server never serves the repository root.

## Prerequisites

- Node.js 24 LTS. The repository includes `.nvmrc` for Node version managers.
- npm 10 or newer.
- Docker Engine with Compose v2 for container testing, and [Trivy](https://github.com/aquasecurity/trivy/releases) for image scanning.

## Local development

```sh
npm ci
cp .env.example .env
npm run dev
```

`npm run dev` prepares the static website and build metadata, loads the optional local `.env` using Node's env-file support, and runs the TypeScript server with automatic restart when server source files change. Website assets are copied at startup; rerun the command after changing the source page or assets.

Open <http://localhost:3000>. The server binds to `0.0.0.0` by default; local browser access uses `localhost`.

To build the compiled application and start it:

```sh
npm run build
npm start
```

`npm start` uses the current process environment and does not implicitly load `.env`. Only `npm run dev` loads `.env`, keeping local environment-file behavior explicit.

## Environment configuration

Copy `.env.example` to `.env` for local development. Supported runtime variables are:

| Variable | Local default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP listen port, integer 1–65535. |
| `HOST` | `0.0.0.0` | HTTP bind address. |
| `NODE_ENV` | `development` | Node runtime mode: `development`, `production`, or `test`. |
| `APP_ENV` | `local` | Deployment environment: `local`, `development`, `production`, or `test`. |
| `LOG_LEVEL` | `info` | Pino log level. |

`APP_VERSION` is generated from `package.json`; `GIT_COMMIT` is written into build metadata by `scripts/write-build-metadata.mjs`, using a supplied build-time `GIT_COMMIT` or the commit from a clean local checkout. A dirty or non-Git checkout gets a clearly marked `local` fallback instead of reporting a commit that does not contain the current files. Deployed `APP_ENV` values reject local-fallback metadata. Do not put credentials in environment files, build metadata, the browser bundle, or Git.

The image sets `NODE_ENV=production`. Compose sets `APP_ENV=local`; future Dev and Prod runtimes will set `APP_ENV=development` and `APP_ENV=production` respectively on the same image.

## Docker

From the repository root:

```sh
export APP_VERSION="$(node -p 'require("./package.json").version')"
export GIT_COMMIT="$(git rev-parse HEAD)"
docker compose up --build --wait
node scripts/verify-container.mjs
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/e2e tests/visual
trivy image --image-src docker --scanners vuln,secret personal-webpage:local
docker compose down
```

Compose builds the Linux AMD64 image on a pinned official Node 24 Debian slim base and serves it at <http://127.0.0.1:3000>. The HTTP smoke test compares every served portfolio file to its source SHA-256 and verifies both API endpoints and 404 responses. The Playwright command uses the installed local test dependencies and runs against the container at the specified URL.

See [container operation and scan policy](docs/deployment.md) for standalone builds, runtime port overrides, and release checks.

## REST API

The OpenAPI 3.1 contract is in [`docs/openapi.yaml`](docs/openapi.yaml). API responses use JSON, and the health/version responses disable caching.

| Method and path | Purpose |
| --- | --- |
| `GET /api/v1/health` | Returns `{"status":"ok","service":"personal-webpage"}`. |
| `GET /api/v1/version` | Returns service name, package version, runtime application environment, and build commit SHA. |
| Other `/api/...` paths | Return a JSON 404. |

The API intentionally has no profile/projects/contact endpoints, contact form, database, or persistence layer in this phase.

## Quality assurance

Install the exact locked dependency tree with `npm ci`. The Stage 3 checks are:

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:visual
npm run test:coverage
npm run test:automation
npm run verify:content
npm run check
```

`npm run check` runs formatting, ESLint, TypeScript checks, build, unit and HTTP integration tests with coverage, deployment automation tests, browser and accessibility checks, visual comparisons, and content hash verification. Formatting covers server, build/test code, and configuration, including the GitHub workflow files.

Playwright uses an installed system Chrome when available, or its managed Chromium otherwise. Visual comparisons require Google Chrome 151.0.7922.169, the browser used to capture the fixed references; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to select a matching binary. The references were captured from the original page with local fonts at 1440×900, 768×1024, and 390×844. They show the initial viewport and are not automatically regenerated. Axe currently records two pre-existing moderate findings; the check fails for new serious or critical issues.

## CI/CD and deployment

The CI/CD workflow runs on pushes to `feature/**`, `fix/**`, `dev`, and `main`, and on pull requests targeting `dev` or `main`. It runs CodeQL, npm audit, the application checks, and an HTTP and Trivy scan of the built Linux AMD64 image. Trusted `dev` pushes publish that same image to GHCR after the checks pass. The published digest and source commit are recorded in a release-candidate artifact.

Dev deployment requires the `development` GitHub environment, an image-backed Render service, and `DEV_DEPLOY_ENABLED=true`. Production promotion is disabled and the live site continues on GitHub Pages. See the deployment docs for setup, validation status, action pins, and recovery. [Deployment configuration](docs/deployment.md) · [Rollback procedure](docs/rollback.md)

## Branch and release policy

- `main` is production source and must remain unchanged by this migration.
- Work on `feature/devops-foundation`; integration into `dev` requires a pull request and owner approval.
- Development deployment uses the CI/CD workflow after owner setup and activation.
- Production promotion remains disabled. Do not change GitHub Pages, CNAME, DNS, or production hosting as part of this foundation.
