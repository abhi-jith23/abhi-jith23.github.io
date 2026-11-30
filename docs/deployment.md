# Container operation

## Image

The Dockerfile pins the official `node:24.22.3-trixie-slim` Debian 13 image by its OCI index digest. Use `linux/amd64` for Render compatibility. The build runs `npm ci` against the lockfile, builds and verifies the public allowlist, compiles the server, and writes build metadata. The runtime application directory contains production dependencies, the package manifest, compiled JavaScript, public assets, and build metadata. The runtime removes the unused npm, Corepack, and Yarn tools and installs `libzstd1` at or above Debian's fixed version for CVE-2026-124851. [Debian security advisory](https://security-tracker.debian.org/tracker/DSA-6657-1)

Node runs as the base image's unprivileged `node` user. It binds to `0.0.0.0` and uses the runtime `PORT`, which defaults to `3000`. Docker health checks use Node's HTTP fetch against `/api/v1/health`. Compose publishes only `127.0.0.1:3000` and inherits the image's health probe with a shorter interval. Compose gives the application 15 seconds to handle SIGTERM.

The OCI version and revision labels match the package version and source SHA. `APP_VERSION` must match `package.json` and `GIT_COMMIT` must be a full hexadecimal commit SHA. Build release candidates from clean, committed checkouts. When testing a dirty working tree locally, the caller-supplied SHA identifies the checkout's HEAD and the resulting image also contains the local changes.

## Build and run outside Compose

```sh
export APP_VERSION="$(node -p 'require("./package.json").version')"
export GIT_COMMIT="$(git rev-parse HEAD)"
docker build --platform linux/amd64 \
  --build-arg APP_VERSION --build-arg GIT_COMMIT \
  --tag personal-webpage:local .
docker run --rm --name personal-webpage-test \
  --stop-timeout 15 --env APP_ENV=development --env PORT=3100 \
  --publish 127.0.0.1:3100:3100 personal-webpage:local
```

In another terminal with the same `GIT_COMMIT`, run `APP_ENV=development node scripts/verify-container.mjs http://127.0.0.1:3100`. Use `docker logs personal-webpage-test` or `docker compose logs webpage` to inspect startup, HTTP requests and shutdown. Use `docker inspect --format '{{json .State.Health}}' personal-webpage-test` to inspect health probe results.

## Image scanning

Scan the same local image that was run and verified. Keep the full report for vulnerabilities at all severities and potential secrets. The vulnerability gate fails on fixable HIGH or CRITICAL findings. Review findings without fixes in the full report. Any release exception requires explicit, time-limited owner approval.

```sh
trivy image --image-src docker --scanners vuln,secret personal-webpage:local
trivy image --image-src docker --scanners vuln --severity HIGH,CRITICAL \
  --ignore-unfixed --exit-code 1 personal-webpage:local
```

## Stage 4 verification

On 2026-11-30, Docker Compose built and ran `personal-webpage:local` on Linux AMD64. The running and scanned image ID was `sha256:f86ec16670983ef4f0fedbf0cb6530c62d698e3e997c3147d0d4ba30749f2f41`. The build used the working tree on `feature/devops-foundation`, whose HEAD was `5eaa182f1c5bb1cd96f6fe2621bbfea6e76c34d8`. Its version endpoint reported `0.1.0`, the supplied HEAD SHA, and the runtime application environment.

- `docker compose build webpage` and `docker compose up --no-build --wait` passed. Docker reported a healthy service, UID 1000, and a loopback-only port binding.
- `node scripts/verify-container.mjs` matched all seven website SHA-256 hashes and MIME types, three API responses, and nine static 404s. Playwright passed seven browser and accessibility tests and three visual comparisons against the container. Axe detected zero new serious or critical issues.
- A standalone `docker run` using `APP_ENV=development` and `PORT=3100` became healthy and passed the same HTTP checks. `docker stop` delivered SIGTERM and the process exited with code 0. A build with missing revision metadata failed as expected.
- `npm run check` passed 34 unit and integration tests with 88.63% line coverage, plus the browser, accessibility, visual, formatting, lint, type, and content checks.
- Trivy 0.76.2 reported zero application package vulnerabilities and zero secrets. The full scan reported 50 HIGH findings across 13 Debian CVEs, 71 MEDIUM, 76 LOW, 15 UNKNOWN, and zero CRITICAL. The HIGH findings had no fixed versions in the scan database. The fixable HIGH/CRITICAL gate exited 0.

## CI and security gates

`ci-cd.yml` runs on GitHub-hosted Ubuntu 24.04. The quality job restores the npm download cache, installs from `package-lock.json`, runs the npm audit, validation and test suites, and compares the original website paths with the baseline Git commit. The visual tests use the exact Google Chrome for Testing build recorded by the baselines. The downloaded browser and Trivy binary are verified with SHA-256.

The GitHub Actions run retains npm audit results, unit-test coverage, browser reports and failure traces, container logs, and a full Trivy report with secret values removed. The npm audit gate fails on HIGH or CRITICAL advisories. The Trivy gate fails on HIGH or CRITICAL findings with a fixed version and on secret findings. The report includes vulnerabilities without a fix. CodeQL uploads findings to GitHub code scanning and blocks publication when a result has security severity 7.0 or higher. Exceptions require explicit, time-limited owner approval.

The CodeQL job analyzes JavaScript and TypeScript with the repository workflow. As of 2026-11-30, GitHub reported CodeQL default setup as `not-configured`. To switch to GitHub default setup, set repository variable `CODEQL_USE_DEFAULT_SETUP=true` before enabling it and require its code scanning check for HIGH or CRITICAL findings on pull requests into `dev`.

Dependabot version updates target `dev` for npm, Docker, and GitHub Actions. They start when GitHub can read the configuration on the default branch. GitHub manages security update pull requests against the default branch. [Dependabot configuration location](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-the-dependabot-yml-file)

| Action | Verified release |
| --- | --- |
| `actions/checkout` | [v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1) |
| `actions/setup-node` | [v7.1.0](https://github.com/actions/setup-node/releases/tag/v7.1.0) |
| `actions/upload-artifact` | [v7.0.2](https://github.com/actions/upload-artifact/releases/tag/v7.0.2) |
| `actions/download-artifact` | [v8.0.2](https://github.com/actions/download-artifact/releases/tag/v8.0.2) |
| `github/codeql-action` | [v4.39.5](https://github.com/github/codeql-action/releases/tag/v4.39.5) |

## GitHub Container Registry

A successful trusted push to `dev` exports the tested and scanned image and its archive checksum. The publication job verifies both the checksum and image ID, then pushes `ghcr.io/abhi-jith23/personal-webpage:<commit-sha>` with the job's `GITHUB_TOKEN`. It reads the remote manifest by digest and checks its config digest against the local image ID. The `release-candidate` artifact records the run ID, commit, app version, image ID, digest, and full immutable image reference.

The owner controls package visibility. If the package already exists, connect it to this repository and give the repository's Actions access permission to publish. For a private package, configure a Render registry credential with pull access. Retain deployed image digests and their release metadata for rollback. [GitHub Container Registry setup](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) · [Render registry credentials](https://render.com/docs/deploying-an-image#credentials-for-private-images)

## Development setup

1. Review and merge the feature pull request into `dev` with `DEV_DEPLOY_ENABLED` unset or false. Wait for the trusted `dev` run to pass. Download its `release-candidate` artifact for the immutable GHCR image reference and confirm the package visibility.
2. Create a Free Render Web Service named `personal-webpage-dev` using **Existing Image** and that verified GHCR reference. Use `NODE_ENV=production` and `APP_ENV=development`, set the health check path to `/api/v1/health`, and keep source auto-deploy off. Add a pull credential in Render if the owner keeps the package private. [Render image-backed services](https://render.com/docs/deploying-an-image)
3. In the GitHub `development` environment, which must allow only the `dev` branch, add `RENDER_API_KEY` as an environment secret. Set the environment variables `RENDER_SERVICE_ID` to the Render service ID and `APP_BASE_URL` to its Render-issued HTTPS origin. [GitHub environment settings](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
4. After approving activation, set the repository Actions variable `DEV_DEPLOY_ENABLED=true`. The next trusted push to `dev` can deploy. If the original `dev` run still matches the current branch tip, rerun all its jobs to use the original trusted push event. Verify the new attempt's digest and deployment records. [GitHub workflow reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

The Render script checks the service configuration before submitting the digest, then polls the requested deployment for up to 20 minutes. The job verifies the website, API version and commit, all assets, and browser behavior after Render reports the deployment live. Ongoing Dev deployments are serialized and continue when another push arrives. Inspect Actions summaries for deployment IDs and smoke results, and the service's Render Events and Logs for deployment and runtime diagnostics. [Render deploy API](https://api-docs.render.com/reference/create-deploy)

## Production remains disabled

`PROD_DEPLOY_ENABLED` is unset. Production remains on GitHub Pages. Future activation requires explicit owner authorization and a separate Render service named `personal-webpage-prod` using `NODE_ENV=production` and `APP_ENV=production`. Configure a GitHub environment named `production` restricted to `main`, require the repository owner as reviewer, and supply its own `RENDER_PROD_API_KEY` secret, `RENDER_PROD_SERVICE_ID`, and `APP_BASE_URL` variables.

When explicitly activated, dispatch the production workflow from `main` with the successful development run ID and expected image digest. The workflow verifies the run, smoke-test evidence, digest in GHCR, and source commit ancestry and tree on `main`. After the repository owner approves the environment deployment, it checks the current `main` tree again, deploys that digest to the separate service, and verifies the production environment and source commit through the API.

## Stage 5 verification

On 2026-11-30, the workflow files passed actionlint 1.7.12 and ShellCheck 0.11.0. Local workflow steps passed `npm ci`, npm audit, formatting, ESLint, type checks, 34 unit and HTTP integration tests, nine automation tests, ten browser, accessibility and visual tests, and the source and built website checks. The container smoke test verified seven file hashes, three API responses, and nine static 404s. A separate run using managed Chromium passed all seven deployment browser smoke tests against the local Dev-mode container.

CodeQL CLI 2.27.6 initially flagged the promotion metadata version regex and the homepage's per-request disk read. The validator now checks the version against the approved Git commit's manifest. The homepage uses the bytes read at server startup, preserves the CSP hashes and website content, and supports conditional requests using a content ETag. The repeat scan examined 22 JavaScript and TypeScript files and reported zero findings. The CI severity gate rejected the initial SARIF and accepted the final report.

The npm audit reported zero vulnerabilities. The Trivy gate passed with zero fixable HIGH or CRITICAL findings and zero secrets. The full scan retained 50 HIGH Debian package findings across 13 CVEs with no published fixes. The tested image ID was `sha256:7112f56af4c968ca3fc1b8aeb824156dbd47c3ac1164236df42ccddbb9c2cc78`. The save, checksum, load, and push steps preserved that image ID through a disposable loopback registry; its manifest digest was `sha256:f061e8cf5e90d181620cbcb8047f13d4b97b14f35bd1a2bcb54d5cece4724ac6`.

Render requests were exercised with mocked API responses. The promotion CLI was also exercised using fixture artifacts and a temporary Git history, including rejection of unrelated `main` changes. The repository's remote branch listing showed only `main`; GitHub reported only the existing Pages environment, and both deployment flags were unset. Hosted workflow execution, live GHCR publication, and Render deployment remain Stage 6 verification.
