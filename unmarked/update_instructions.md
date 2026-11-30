# Personal Webpage — Application and DevOps Migration

## 1. Project objective

Convert the existing personal portfolio website into a
production-oriented, containerized web application with a
Node.js REST API and a complete CI/CD lifecycle.

Repository:
https://github.com/abhi-jith23/abhi-jith23.github.io

Current production domain:
https://asenthilkumar.com

Current production hosting:
GitHub Pages.

The initial migration must deploy only to the development
environment. Existing production must remain operational.

## 2. Non-negotiable requirements

- Do not change any existing portfolio content.
- Do not redesign the website.
- Do not rewrite existing text, project descriptions,
  experience, certifications, skills or personal details.
- Preserve all images, fonts, links and the resume.
- Preserve responsive layouts and existing interactions.
- Preserve all current section IDs and anchor navigation.
- Preserve accessibility and keyboard behavior.
- Do not introduce a contact form.
- Do not introduce a database.
- Do not migrate to React in this phase.
- Do not introduce unnecessary microservices.
- Do not modify the main branch.
- Do not deploy to production.
- Do not modify production DNS or GitHub Pages settings.
- Do not purchase hosting or other paid services.
- Do not expose credentials, tokens or secrets.
- Do not force-push or rewrite Git history.
- Do not delete untracked user files or local drafts.
- Do not claim that a test or deployment passed unless
  it was actually executed and verified.

## 3. Establish the baseline

Before modifying any files:

1. Inspect git status and local changes.
2. Fetch the latest remote references.
3. Identify the latest origin/main commit.
4. Compare the local checkout with origin/main.
5. Inspect the complete tracked repository tree.
6. Read the actual current index.html.
7. Inspect all existing frontend interactions.
8. Inspect the current asset paths.
9. Confirm that resume.pdf exists.
10. Inspect CNAME and preserve it.
11. Record the baseline Git commit SHA.
12. Record hashes of all existing website files.
13. Capture desktop and mobile reference screenshots.
14. Record all section IDs, visible text and links.

The latest origin/main is the content source of truth.

The historical repository handoff may be outdated.
Never restore older content from that handoff.

Known current sections include:

- home
- skills
- projects
- experience
- certifications
- contact

Verify these against the latest source.

Current project interactions use expandable cards.
The current contact section contains direct contact links.

If the remote repository has changed, preserve the
latest verified behavior rather than assuming this
description is still exact.

## 4. Branching strategy

Branches:

- main: existing production branch
- dev: development integration branch
- feature/*: individual development changes
- fix/*: bug fixes

Create dev from the latest origin/main if dev does
not already exist.

Create feature/devops-foundation from dev.

Perform implementation on feature/devops-foundation.

Do not modify main.

All integration into dev must use a pull request.

Do not merge the pull request without owner approval.

Once merged into dev, the pipeline should automatically
deploy to the development environment when enabled.

## 5. Selected technology stack

Runtime:
- Node.js 24 LTS
- npm
- TypeScript
- Express.js 5

Frontend:
- Existing HTML
- Existing CSS
- Existing vanilla JavaScript
- No frontend framework migration

Development tools:
- tsx
- ESLint
- Prettier
- EditorConfig

API and logging:
- Express
- Zod for environment validation
- Helmet for HTTP security headers
- Pino
- pino-http
- OpenAPI 3.1

Testing:
- Vitest
- Supertest
- Playwright
- Playwright accessibility checks using axe-core

Infrastructure:
- Docker
- Docker Compose
- GitHub Actions
- GitHub Container Registry
- GitHub Environments
- Render

Security:
- Dependabot
- CodeQL
- Trivy
- npm audit

Select compatible stable package versions.
Commit package-lock.json.
Do not invent or guess dependency version numbers.
Use npm ci for reproducible installations.

## 6. Repository organization

Create and maintain:

- src/server/
- scripts/
- tests/unit/
- tests/integration/
- tests/e2e/
- tests/visual/
- docs/
- .github/workflows/

Keep the existing index.html, fonts/, img/, resume.pdf
and CNAME in their current locations.

Do not move or modify these existing website files
during the initial migration.

Add:

- package.json
- package-lock.json
- tsconfig.json
- eslint.config.mjs
- .prettierrc.json
- .editorconfig
- .nvmrc
- .env.example
- .gitignore
- .dockerignore
- Dockerfile
- compose.yaml
- vitest.config.ts
- playwright.config.ts
- README.md
- AGENTS.md
- CHANGELOG.md

Generated files must be excluded from Git.

## 7. Node.js application

Implement a single Express application.

Separate application creation from server startup:

- app.ts creates and configures the Express application.
- server.ts starts the HTTP server.
- routes/ defines API endpoints.
- middleware/ defines shared middleware.
- config/ validates environment variables.
- utils/ provides logging and supporting utilities.

The Express application must be importable without
automatically starting an HTTP listener.

This is required for integration testing.

The application must:

- Listen on 0.0.0.0 inside containers.
- Use the PORT environment variable.
- Default to port 3000 for local development.
- Serve static content from dist/public only.
- Serve index.html at the root URL.
- Serve existing images, fonts and resume.pdf.
- Never expose the repository root as static content.
- Handle SIGTERM and SIGINT gracefully.
- Return appropriate HTTP status codes.
- Return a proper 404 for nonexistent routes.
- Never expose stack traces in public error responses.

## 8. Frontend build process

Implement scripts/build-frontend.mjs.

The build must:

1. Remove stale generated frontend output.
2. Create dist/public.
3. Copy the existing index.html.
4. Copy the existing fonts directory.
5. Copy the existing img directory.
6. Copy the existing resume.pdf.
7. Preserve the existing relative URL structure.
8. Verify that required assets exist.
9. Fail if required assets are missing.

Use an explicit allowlist of public website files.

Do not copy:

- .git
- .github
- local drafts
- environment files
- server source code
- documentation
- developer instructions
- credentials
- test fixtures
- CNAME

CNAME must remain unchanged in the repository for
the existing GitHub Pages configuration.

Compile the TypeScript backend to dist/server.

Do not minify, reformat or optimize the existing
frontend in this phase.

Use file hashes to verify that the deployed website
assets are identical to the original source assets.

## 9. REST API specification

Use the prefix:

/api/v1

Implement the following endpoints.

GET /api/v1/health

HTTP 200:
{
  "status": "ok",
  "service": "personal-webpage"
}

Requirements:

- Return JSON.
- Do not expose secrets or system information.
- Disable caching.

GET /api/v1/version

HTTP 200:
{
  "service": "personal-webpage",
  "version": "<package-version>",
  "environment": "<application-environment>",
  "commit": "<build-commit-sha>"
}

Requirements:

- Version is derived from package.json.
- Commit SHA is embedded at Docker build time.
- The environment is read at runtime.
- Disable caching.
- Do not return credentials, host paths or system details.

Unknown API routes must return a JSON 404 response.

Document the API in docs/openapi.yaml using OpenAPI 3.1.

Do not add project, profile or contact endpoints yet.
These will be implemented in separate future changes.

## 10. Environment configuration

Use validated environment variables.

Required configuration:

PORT=3000
HOST=0.0.0.0
NODE_ENV=development
APP_ENV=local
LOG_LEVEL=info

APP_ENV allowed values:

- local
- development
- production
- test

APP_VERSION and GIT_COMMIT must be supplied through
build metadata.

For local non-container development, use a clearly
identified local version or Git commit fallback.

For deployed containers, missing build metadata must
fail startup or fail deployment verification.

Development deployment:

NODE_ENV=production
APP_ENV=development

Production deployment:

NODE_ENV=production
APP_ENV=production

The application must distinguish the runtime Node.js
mode from the deployment environment.

Use .env.example to document local variables.

Load local .env only through the documented local
development mechanism.

Do not commit .env files.

Do not place deployment credentials inside the
application environment or Docker image.

## 11. npm commands

Provide the following commands:

npm run dev
npm run build
npm start
npm run lint
npm run format
npm run format:check
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:visual
npm run test:coverage
npm run verify:content
npm run check

Expected behavior:

dev:
Build or prepare the static frontend and run the local
backend with automatic restart for server source changes.

build:
Create the public deployment directory and compile
the backend.

start:
Run the compiled production application.

lint:
Check new application and automation code.

format:
Format new application and automation files only.

format:check:
Verify formatting without changing files.

typecheck:
Check TypeScript types without generating output.

test:unit:
Execute unit tests.

test:integration:
Execute HTTP and API integration tests.

test:e2e:
Execute Playwright browser tests.

test:visual:
Execute visual regression tests.

test:coverage:
Generate a test coverage report.

verify:content:
Verify original website content and copied assets.

check:
Run all mandatory non-interactive validation checks.

Explicitly exclude original website files from
automatic formatting and lint fixes.

## 12. Docker implementation

Create a multi-stage Dockerfile.

Use an official Node.js 24 Debian slim image.
Pin the approved base image version and digest.

Build stage:

- Install locked dependencies with npm ci.
- Copy only required build inputs.
- Build frontend assets.
- Compile TypeScript.
- Produce deployment metadata.

Runtime stage:

- Install production dependencies using the lockfile.
- Copy only compiled code and public assets.
- Exclude development dependencies and tests.
- Run the application as a non-root user.
- Set NODE_ENV=production.
- Support runtime PORT configuration.
- Include a health check using Node.js HTTP or fetch.
- Do not assume curl is installed in the image.
- Use an exec-form startup command.
- Support graceful shutdown.

The image must not contain:

- Git metadata
- credentials
- local environment files
- local drafts
- private documentation
- test artifacts
- unnecessary source files

Add OCI image labels for:

- source repository
- application version
- source commit SHA

Ensure that the production image is Linux AMD64
compatible for Render.

Use the same Docker image in Dev and Prod.

Create compose.yaml for local container testing.

Requirements:

- Bind local access to 127.0.0.1:3000.
- Include a restart policy suitable for local testing.
- Include a health check.
- Set APP_ENV=local.
- No privileged mode.
- No Docker socket mount.
- No unnecessary services.

Do not introduce a database container.

## 13. Git ignore configuration

Ignore:

- node_modules/
- dist/
- coverage/
- .nyc_output/
- .env
- .env.*
- logs/
- *.log
- temporary files
- OS-generated files
- IDE metadata
- Playwright test output
- browser test reports
- TypeScript build metadata
- local untracked HTML drafts
- local agent/cache configuration if appropriate

Keep .env.example tracked using an exception rule.

Do not ignore:

- package-lock.json
- website source files
- required public assets
- resume.pdf
- CNAME
- GitHub workflows
- test source code
- intentional visual regression reference images
- update_instructions.md
- AGENTS.md

Merge existing ignore rules rather than removing them
without justification.

Create a .dockerignore that excludes unnecessary and
sensitive build-context files.

## 14. Automated testing

### Unit tests

Test:

- Environment validation.
- Version metadata handling.
- Error response construction.
- Other independently testable server utilities.

Use deterministic tests without external services.

### API integration tests

Use Supertest against the Express application.

Test:

- Root page returns HTTP 200.
- Health endpoint returns valid JSON.
- Version endpoint has the correct schema.
- Unknown API routes return HTTP 404.
- Unknown static routes return HTTP 404.
- Existing image assets are accessible.
- Existing font assets are accessible.
- resume.pdf returns the correct content type.
- Private files and developer instructions cannot
  be retrieved through the HTTP server.
- API error responses do not leak stack traces.

### Browser tests

Use Playwright with Chromium.

Test:

- Page loads without application errors.
- Existing sections remain present.
- Desktop navigation works.
- Mobile navigation opens and closes.
- Mobile navigation closes on Escape.
- Anchor navigation works.
- Expandable project cards work.
- Existing links retain their original targets.
- Resume link remains accessible.
- All local website assets load.
- Mobile layouts have no unexpected horizontal overflow.

Determine the exact assertions from the current
website source.

Do not write tests for functionality that no longer
exists in the current website.

### Visual regression

Capture the current website before migration.

Compare the new application with the baseline using:

- Desktop: 1440 x 900
- Tablet: 768 x 1024
- Mobile: 390 x 844

Use the same browser version, fonts and rendering
environment for baseline and comparison.

Disable animations during screenshot comparison.

Inspect and document meaningful visual differences.

Do not automatically regenerate baseline screenshots
to hide a regression.

### Accessibility

Run axe-core checks.

Preserve existing semantics, labels, keyboard
interaction and focus behavior.

Record existing accessibility issues separately.

Do not silently redesign the frontend to fix
pre-existing accessibility issues.

Fail the migration if new serious accessibility
regressions are introduced.

## 15. Continuous integration

Create .github/workflows/ci-cd.yml.

Trigger CI on:

- Feature branch pushes.
- Fix branch pushes.
- Pushes to dev.
- Pushes to main.
- Pull requests targeting dev.
- Pull requests targeting main.

Use GitHub-hosted Ubuntu runners.

CI must execute:

1. Checkout source code.
2. Configure Node.js 24.
3. Restore npm dependency cache.
4. Run npm ci.
5. Run formatting checks.
6. Run ESLint.
7. Run TypeScript checks.
8. Run unit tests.
9. Run integration tests.
10. Build the application.
11. Install Playwright Chromium and dependencies.
12. Run browser and accessibility tests.
13. Run visual regression checks.
14. Verify original website asset hashes.
15. Build the Docker image for linux/amd64.
16. Start the built container.
17. Test the container HTTP endpoints and assets.
18. Scan the actual built image using Trivy.
19. Upload relevant test and coverage reports.

Stop immediately when a mandatory quality gate fails.

Start and stop test servers reliably.

Always clean up test containers.

Use a job timeout.

Retain diagnostic test reports on failure.

Use read-only GitHub token permissions by default.

Do not provide deployment secrets to pull request jobs.

Do not use pull_request_target to execute untrusted
pull request code.

Pin GitHub Actions to verified full commit SHAs.

Select supported action releases and document them.

## 16. Security scanning

Configure:

- npm audit for dependency vulnerabilities.
- Trivy for Docker image vulnerabilities.
- CodeQL for JavaScript and TypeScript source analysis.
- Dependabot for npm, Docker and GitHub Actions updates.

Fail release checks on actionable HIGH or CRITICAL
vulnerabilities according to a documented policy.

Any exception must be explicitly documented,
time-limited and approved by the owner.

Do not hide security findings.

Do not run npm audit fix --force automatically.

Configure Dependabot to open update pull requests
against dev.

Do not enable unattended dependency auto-merging.

Do not upload conflicting duplicate CodeQL results
if GitHub default code scanning is already enabled.

## 17. Container registry

Use GitHub Container Registry.

Image repository:

ghcr.io/abhi-jith23/personal-webpage

Publish only from trusted pushes to dev after all
mandatory CI checks have passed.

Tag each image with its full Git commit SHA.

Do not use latest as the authoritative release tag.

Use GITHUB_TOKEN for registry publication.

Grant packages: write only to the trusted publication
job that needs it.

Publish the same image that was tested and scanned.
Do not rebuild an untested replacement image.

After publishing:

- Obtain the immutable registry image digest.
- Record the source commit.
- Record the application version.
- Record the CI workflow run ID.
- Record the complete digest-based image reference.

Example reference:

ghcr.io/abhi-jith23/personal-webpage@sha256:<digest>

Upload this metadata as a release-candidate artifact.

The Docker package may be public because the
website and application source are public.

Package visibility must be set by the owner.

Before publication, verify that the image contains
no private or sensitive files.

## 18. Development deployment

Use a Render image-backed Web Service.

Development service name:

personal-webpage-dev

Use a separate GitHub Environment named development.

Only allow the dev branch to deploy to it.

Development deployment must happen only when:

- The event is a trusted push to dev.
- All required CI checks have passed.
- The Docker image was published successfully.
- Its immutable digest is available.
- DEV_DEPLOY_ENABLED is true.

DEV_DEPLOY_ENABLED is a repository-level GitHub
Actions variable.

Default behavior when missing or false:
skip deployment but continue CI and image publication.

Disable automatic source-based deployments on Render.

GitHub Actions must control deployment.

GitHub environment secrets:

RENDER_API_KEY

GitHub environment variables:

RENDER_SERVICE_ID
APP_BASE_URL

Create scripts/deploy-render.mjs.

Deploy using the Render REST API:

POST /v1/services/{serviceId}/deploys

API base URL:

https://api.render.com

Supply the digest-based image reference in imageUrl.

Authenticate with the Render API key.

Capture the deployment ID returned by Render.

Poll:

GET /v1/services/{serviceId}/deploys/{deployId}

Wait until the requested deployment becomes live.

Fail if the deployment fails, is cancelled or
exceeds the configured deployment timeout.

Do not treat an accepted HTTP deployment request
as a successful deployment.

After deployment:

- Check the website root URL.
- Check /api/v1/health.
- Check /api/v1/version.
- Verify APP_ENV is development.
- Verify the reported commit is the expected commit.
- Check resume.pdf.
- Check representative image and font assets.
- Run deployed browser smoke tests.

Allow bounded retries for startup and cold starts.

Use deployment concurrency controls to prevent
overlapping deployments.

Do not interrupt an active deployment merely because
a new commit has arrived.

Record the deployment ID, source commit, image digest,
environment URL and smoke-test results.

Produce a GitHub Actions workflow summary.

## 19. Production delivery workflow

Create .github/workflows/promote-production.yml.

Production must remain disabled in this migration.

Use a separate GitHub Environment named production.

The workflow must:

- Use workflow_dispatch for manual releases.
- Run only from main.
- Require PROD_DEPLOY_ENABLED=true.
- Require the production environment.
- Require owner approval before deployment.
- Use a separate production Render service.
- Use production-specific environment configuration.
- Never deploy using the development service ID.

Require an input identifying a successful development
CI/CD run and its expected image digest.

Before promotion:

1. Verify the selected run belongs to this repository.
2. Verify it was triggered by a trusted dev push.
3. Verify the run succeeded.
4. Verify the development deployment and smoke-test
   job actually completed successfully.
5. Read the release-candidate metadata from that run.
6. Verify that the input digest matches the metadata.
7. Verify that the image exists in GHCR.
8. Verify the source commit is included in main.
9. Verify the approved source tree matches main.
10. Reject unexpected or unapproved image references.

If main contains unrelated source changes, do not
promote the older development image.

Deploy exactly the tested digest.

Do not rebuild the image for production.

Run production smoke tests and verify the source
commit and APP_ENV=production.

PROD_DEPLOY_ENABLED must remain missing or false.

Do not create a paid production hosting service.
Do not change DNS.
Do not disable GitHub Pages.
Do not execute the production deployment workflow.

Document the future production activation procedure.

## 20. Deployment rollback

Document how to redeploy a previous known-good
immutable image digest.

Maintain release metadata for deployed versions.

Never delete an image required for rollback.

Development rollback may use a documented manual
Render deployment of a previously verified digest.

Production rollback must require owner authorization.

After a failed smoke test:

- Mark the deployment verification as failed.
- Record the failure details.
- Identify the previously successful deployment.
- Provide the appropriate rollback procedure.

Do not silently report successful deployment after
rolling back.

Do not automatically roll back to an unknown image.

## 21. Application security

Configure security headers using Helmet.

Verify compatibility with the current website.

The existing frontend contains inline scripts and CSS.

Use CSP hashes or another controlled approach that
preserves the existing inline code without requiring
a broad unsafe-inline script policy.

Do not change frontend behavior simply to satisfy
an incompatible default security header.

Use same-origin API requests when frontend API
integration is implemented in the future.

Do not enable unrestricted CORS.

Validate runtime configuration.

Do not expose environment variables to visitors.

Disable Express framework identification headers.

Do not log request bodies, authorization headers,
cookies, API keys or personal information.

Use HTTPS through the hosting platform.

Prevent directory listings.

Prevent access to private repository files.

Do not expose administrative or debugging endpoints.

## 22. Logging and observability

Use Pino structured JSON logging.

Record:

- Application startup.
- Application shutdown.
- Request method.
- Safe request path without sensitive query strings.
- HTTP response status.
- Response duration.
- Server errors.
- Application environment.
- Application version.

Avoid recording personal information unnecessarily.

Use the hosting platform logs for deployed services.

Use the health endpoint for hosting health checks.

Use the version endpoint to identify deployed releases.

Document how to inspect:

- Local container logs.
- GitHub Actions logs.
- Render deployment events.
- Render application logs.

Do not implement Prometheus, Grafana or a separate
logging cluster in this initial migration.

## 23. Documentation

README.md must include:

- Project overview.
- Technology stack.
- Architecture overview.
- Repository structure.
- Prerequisites.
- Local installation.
- Local development.
- Testing commands.
- Docker commands.
- API endpoints.
- Branching strategy.
- CI/CD workflow.
- Development deployment setup.
- Production deployment status.
- Known limitations.

docs/architecture.md must describe the application
and delivery architecture.

docs/api.md must explain the API contract.

docs/openapi.yaml must define the REST API.

docs/deployment.md must document GitHub Environments,
GHCR package setup and Render configuration.

docs/rollback.md must explain rollback procedures.

docs/troubleshooting.md must document common failures.

CHANGELOG.md must record actual implemented changes.

Do not add fictional implementation results,
test counts or deployment URLs.

## 24. Agent instructions

Create AGENTS.md in the repository root.

AGENTS.md must instruct future coding agents to:

- Read update_instructions.md before major changes.
- Read the README and existing architecture documentation.
- Inspect Git state before modifying files.
- Preserve existing website content.
- Follow the branch and deployment policies.
- Run relevant tests before claiming completion.
- Never expose secrets.
- Never deploy production without explicit authorization.
- Record implementation decisions and known limitations.
- Keep documentation synchronized with actual behavior.

## 25. Implementation stages

Stage 1: Repository baseline

- Inspect latest repository state.
- Create the development branch structure.
- Record website and asset baselines.
- Prepare the implementation plan.

Stage 2: Application foundation

- Scaffold Node.js and TypeScript.
- Implement Express.
- Implement static content serving.
- Implement REST endpoints.
- Implement runtime configuration.
- Implement structured logging.
- Add local development commands.

Stage 3: Quality assurance

- Add linting and formatting.
- Add unit tests.
- Add integration tests.
- Add browser tests.
- Add accessibility checks.
- Add visual regression verification.

Stage 4: Containerization

- Implement Dockerfile.
- Implement Docker Compose.
- Build and run the container locally.
- Verify container health and frontend behavior.
- Scan the image for vulnerabilities.

Stage 5: CI/CD infrastructure

- Implement GitHub Actions.
- Implement GHCR publication.
- Implement Dev deployment automation.
- Implement the disabled production promotion workflow.
- Implement dependency and security scanning.

Stage 6: Development release

- Submit the implementation pull request targeting dev.
- Wait for owner-controlled review and merge.
- Run all CI checks after merging.
- Publish the tested Docker image.
- Configure the Dev hosting service.
- Enable the Dev deployment workflow.
- Deploy to Dev.
- Verify the deployed application.

Stage 7: Documentation and handover

- Complete the operational documentation.
- Record actual deployment details.
- Record actual test results.
- Record limitations and unresolved issues.
- Explain the future production activation process.

## 26. Definition of done

The initial migration is complete only when:

- The original website content remains unchanged.
- The original website assets remain unchanged.
- Existing frontend interactions still work.
- Local Node.js execution works.
- The REST API works.
- The production Docker image builds successfully.
- The Docker container starts and becomes healthy.
- All mandatory CI checks pass.
- Security findings have been addressed or documented.
- A versioned image exists in GHCR.
- The Dev deployment succeeds.
- The deployed commit matches the tested commit.
- The deployed frontend and API are verified.
- Rollback instructions are documented.
- Production remains untouched.
- The production promotion workflow remains disabled.
- Documentation accurately describes the system.

If external account setup prevents deployment,
complete and verify every locally achievable step.

Explicitly report the missing external setup.

Do not mark deployment complete until it has actually
been executed and verified.

## 27. Final implementation report

At the end of each implementation stage, provide:

1. Summary of completed work.
2. Files created.
3. Files modified.
4. Commands executed.
5. Actual test results.
6. Security findings.
7. Git branch and commit information.
8. Current deployment status.
9. Known limitations.
10. Required owner actions.

Keep the implementation focused on this specification.

Do not introduce unrelated features or redesigns.