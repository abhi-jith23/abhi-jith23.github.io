# Changelog

All entries describe implemented work; no test or deployment result is implied unless explicitly recorded.

## 0.1.0 — Stage 2 application foundation

- Added a TypeScript Express 5 application with separate app creation and HTTP startup.
- Added the versioned health and version endpoints, JSON API 404s, safe generic error responses, Helmet security headers, Pino request logging, and runtime environment validation.
- Added an explicit, hash-verified website build allowlist for `index.html`, local fonts, profile image, and resume.
- Added local development, TypeScript compilation, build metadata, and start commands.
- Preserved the original website files, links, content, responsive rules, interactions, `CNAME`, and resume in place.
- No production deployment or production configuration changes were made.

## Stage 3 — Quality assurance

- Added ESLint, Prettier, EditorConfig, Vitest, Supertest, Playwright, axe-core, and the required npm validation commands. Formatting and lint rules exclude the original website source and assets.
- Added unit tests for environment validation, build metadata handling, and public error responses; HTTP tests for static content, API contracts, 404s, private-file denial, and error redaction; and browser tests for navigation, accordions, links, local assets, mobile overflow, and accessibility.
- Added a source/build allowlist and SHA-256 verifier. The Stage 2 frontend builder now imports the same allowlist so build and verification cannot drift.
- Added a 768×1024 tablet screenshot reference from the unchanged original page. Fixed desktop, tablet, and mobile comparisons pass against the original references in Chrome 151.0.7922.169.
- Recorded the two pre-existing moderate axe findings in `tests/accessibility/baseline.json`; no serious or critical accessibility regressions were found.
- Resolved a peer dependency conflict between TypeScript 7 and the current stable TypeScript ESLint package by moving the compiler to TypeScript 6.0.3. The dependency tree installed with `npm ci` and reported zero vulnerabilities.
- `npm run check` passed: 34 unit/integration tests, 7 browser/accessibility tests, 3 visual comparisons, formatting, lint, typecheck, build, and seven-file content/hash verification. Coverage was 88.63% lines.
- No website content/assets, production settings, deployment services, or DNS were changed.

## Stage 4 — Containerization

- Added a Linux AMD64 multi-stage Docker build with a pinned Node 24 Debian slim base, locked production dependencies, OCI source/version/revision labels, and a non-root runtime. Compose binds to loopback, uses the image health probe, and allows graceful shutdown.
- Restricted the build context to the inputs required to build the server and public website. Added a smoke test for all seven served file hashes and MIME types, health and version metadata, and API and static 404s.
- Passed `npm run check` and all 10 Playwright browser, accessibility, and visual comparisons against the running container. The same image passed HTTP checks with `APP_ENV=development` and `PORT=3100` and exited cleanly after SIGTERM.
- Patched `libzstd1` and removed unused build tooling from the runtime after the initial Trivy scan. The final image passed the fixable HIGH/CRITICAL gate. The full report recorded 50 HIGH Debian package findings across 13 CVEs with no published fixes, zero CRITICAL findings, and zero secrets.
- Container verification ran locally. Image publication and deployment are later stages.

## Stage 5 — CI/CD infrastructure

- Added pinned GitHub Actions for application and container CI, npm audit, CodeQL, Trivy, and trusted Dev image publication. Added Dependabot version update configuration for npm, Docker, and Actions.
- Added digest-based Render deployment and a manual production promotion workflow with approval, provenance, and source-tree checks. Production remains disabled.
- Removed the homepage's per-request file read and replaced promotion metadata version parsing with verification against the approved Git commit's manifest. The repeat CodeQL scan reported zero findings.
- Validated workflow syntax and shell steps, 34 application tests, nine deployment automation tests, ten browser and visual tests, and seven deployment browser smoke tests. The local registry test preserved the tested image ID. npm audit reported zero vulnerabilities; the Trivy gate passed with 13 unfixed HIGH Debian CVEs retained in the report.
- Recorded owner setup, verification commands, and rollback procedures. Hosted CI, GHCR, and Render verification await the development release.
