# Personal Webpage Migration — Stage 1 Baseline and Plan

- **Prepared** 2026-11-30
- **Stage** 1 — Repository baseline
- **Baseline source** Freshly fetched `origin/main` at `5eaa182f1c5bb1cd96f6fe2621bbfea6e76c34d8` (`Uploaded Resume`)
- **Scope** Baseline, references, and plan

The requirements in [`unmarked/update_instructions.md`](../unmarked/update_instructions.md) are the controlling specification. Stage 1 preserved the local `unmarked/` directory. Stage 2 kept the historical handoff excluded and added explicit exceptions for `update_instructions.md` and `AGENTS.md`. The development release includes the migration specification and the root agent instructions. The original website files and recorded hashes are the content baseline.

## 1. Git baseline and branch state

After `git fetch origin`, local `main` and `origin/main` were identical. `git diff main origin/main` and `git diff origin/main HEAD` were empty. The complete tracked source tree at baseline was:

```text
CNAME
fonts/ArchivoBlack-Regular.ttf
fonts/InstrumentSerif-Italic.ttf
fonts/InstrumentSerif-Regular.ttf
fonts/Inter-VariableFont_opsz,wght.ttf
img/profile_picture.png
index.html
resume.pdf
```

Initial working-tree state before Stage 1 branch setup: one untracked user file, `.gitignore`; no tracked modifications or staged changes. `.gitignore` contains `.DS_Store`, `Thumbs.db`, `*.swp`, `*.tmp`, and `/unmarked`. Keep it and every file under `unmarked/` intact.

Branches created for this work, all initially at the recorded baseline commit:

| Branch | Starting point | Purpose/status |
| --- | --- | --- |
| `main` | `origin/main` | Production source branch; unchanged. |
| `dev` | `origin/main` | Local development integration branch; created because no local or remote `dev` existed. Tracks `origin/main` until a remote `dev` is established through the authorized workflow. |
| `feature/devops-foundation` | `dev` | Current working branch for the implementation. Stage 1 plan and screenshot references are recorded here. |

Do all implementation on `feature/devops-foundation`. Submit a pull request to `dev` for integration and wait for owner review/approval; do not merge it on the owner's behalf. Never push directly to `main`, deploy production, or rewrite history.

## 2. Current repository and runtime baseline

- Repository: `abhi-jith23/abhi-jith23.github.io`; the specified production domain is `https://asenthilkumar.com` and the specified current production host is GitHub Pages.
- This is currently one static HTML document with embedded CSS and vanilla JavaScript. It has no `package.json`, lockfile, application server, API, framework, build script, CI workflow, Docker configuration, or test suite.
- There are no existing tracked local drafts. The only tracked frontend document is `index.html`.
- `CNAME` contains exactly `asenthilkumar.com` (no trailing newline). Preserve that file byte-for-byte. Keep it in the repository for the existing Pages setup; the future Docker public allowlist must not copy it into `dist/public`.
- `resume.pdf` exists (PDF 1.5; 191,281 bytes) and the profile page links to it using the download name `Abhijith_Senthilkumar_Resume.pdf`.
- `img/profile_picture.png` is a 3000×3000 RGBA PNG. Four local TTF fonts are referenced by the embedded stylesheet. No external CSS/JS package is used.
- The `<head>` contains charset, viewport, and title `Abhijith Senthilkumar`. No description, Open Graph tags, favicon, or structured-data file was found.
- The page is static and makes no `fetch` or storage calls. It has no contact form. Contact is through direct links only.

### Original website file hashes (SHA-256)

These are the pre-implementation source hashes. `CNAME` is recorded for preservation but is intentionally excluded from the future public build output.

| File | SHA-256 |
| --- | --- |
| `CNAME` | `ee357f173f48ad692f5b22cc2d119d46bf486eabb3cd17a796649ab1911b5100` |
| `index.html` | `edf46f2ed9f51b0695532fca886ebf61e2eb9355c628b281f75aa48863675628` |
| `resume.pdf` | `2e8f1d6b793d9a62721b104f0db949be6d415a94d73a67c7e64a18fde928b1b7` |
| `fonts/ArchivoBlack-Regular.ttf` | `da5bbe6b46a9d1e47128a4b2f3956b7867832902b337884d96080745f785fc7b` |
| `fonts/InstrumentSerif-Italic.ttf` | `9c86e4d5a47b50224a2463a9eca8535835257c8e85c470c2c6b454b1af6f046e` |
| `fonts/InstrumentSerif-Regular.ttf` | `56ac3be03ac3ba283196b3e77850ab2ffcf56cfb6fd3212c5620109a972f8c99` |
| `fonts/Inter-VariableFont_opsz,wght.ttf` | `0be2399ea925f1f83ff974764761da9860ec50742ed29a5d4c1ffd0c5c7ac3a8` |
| `img/profile_picture.png` | `7eeedf5eb14c898ebb184c8d3c622189eca29319279cb754792d2be763b8abcd` |

### Screenshot references

Captured from the checked-out `index.html` using installed Google Chrome 151.0.7922.169 in headless mode, with local file assets loaded, compositor stages completed, virtual time advanced by 5 seconds, and scrollbars hidden. The screenshots show the initial viewport at the indicated size.

| Viewport | Reference image | SHA-256 |
| --- | --- | --- |
| Desktop, 1440×900 | [`tests/visual/baselines/desktop-1440x900.png`](../tests/visual/baselines/desktop-1440x900.png) | `4c8bcb14e8e5d360ca88ba1015e3fbba26383313c64ad3963cbf1dbf0ee256dc` |
| Mobile, 390×844 | [`tests/visual/baselines/mobile-390x844.png`](../tests/visual/baselines/mobile-390x844.png) | `eabe1538dd9780d3d9a4a5a3328ea7ef6873865fce4308cb7ff5bd8654dc4353` |

These are references only; no browser behavior, accessibility, build, or deployment tests were run in Stage 1. Stage 3 should add a tablet baseline at 768×1024 and configure stable screenshot comparison without silently replacing references.

## 3. Website baseline: content, links, assets, and behavior

### Sections and visible copy

The current `index.html` contains these section IDs in document order: `home`, `skills`, `projects`, `experience`, `certifications`, `contact`. The fixed navigation labels are **About Me**, **Skills**, **Projects**, **Experience**, **Certifications**, and **Contact Me**, each linking to the matching section anchor. The footer reads `© Abhijith Senthilkumar.`

**Home / About Me**

- Name: Abhijith Senthilkumar.
- Intro line: “I build forecasting models, risk dashboards, and AI-assisted tools that turn raw data into decisions people can act on.”
- Bio: “Master's student in Data Science at the University of Luxembourg. I specialize in time-series forecasting and data analytics, build RAG-based AI assistants, and work end-to-end from feature engineering and model evaluation in Python and SQL to decision dashboards in Streamlit and Power BI.”
- Facts: Current Role — “MSc Data Science Student”; Current Focus — “Data Analytics, ML, Gen AI, RAG, Forecasting”; Location — “Luxembourg, LU”; Availability — “Open to internships and applied data / AI roles”.

**Skills**

Intro: “I work across the full data and AI workflow: understanding the problem, cleaning and validating data, building features, training and evaluating models, and turning results into dashboards, reports, or AI-assisted tools that people can actually use.” The six card categories and skill chips are:

- Programming & Data: Python, SQL, R, DuckDB, MongoDB, Neo4j.
- Machine Learning & Deep Learning: Scikit-learn, PyTorch, TensorFlow, XGBoost, LightGBM, NLP / Transformers.
- Statistics & Forecasting: Probability & Statistics, Feature Engineering / PCA, Backtesting, ARIMA / ARIMAX, Holt-Winters, LSTM / GRU.
- Generative AI & LLM Systems: RAG Pipelines, Embeddings / Vector Search, FAISS, LLM APIs / Inference, Prompt Engineering, LangChain.
- Data Analysis & Visualization: Pandas / NumPy, Matplotlib / Seaborn, Plotly / ggplot2, SciPy / Tidyverse, Data Storytelling.
- BI, Reporting & Deployment: Power BI, Excel, Streamlit, Docker, Flask / FastAPI, Git / GitHub.

**Projects**

Intro: “Selected projects showing practical work in credit risk analytics, forecasting, business intelligence, and applied machine learning.” Each card has a button labeled “Click to view more details” that changes to “Hide details” when open, plus a “View Project” link.

1. **Credit Risk BI & Decisioning Dashboard** — Analytics Dashboard | Nov 2025 – Feb 2026; tag Analytics & BI; summary: “Credit risk analytics system from ingestion to data-quality contracts, DuckDB warehousing, PD modelling, SQL KPI marts, and Streamlit decision dashboards.” Tags: Streamlit, DuckDB, Docker. Objective: credit-risk analytics for underwriting, portfolio monitoring, probability-of-default scoring, and decision policy simulation. Approach: ingestion, data-quality contracts, DuckDB warehousing, PD modelling, SQL KPI marts, Streamlit dashboards. Results: ROC/PR, calibration, Brier score, threshold analysis, and approve/review/decline policy simulation under business constraints. Tools: Python, Streamlit, scikit-learn, DuckDB, SQL, Docker. The expanded card currently shows the badge “80% variance retained, 285→91 features”.
2. **Stocks Next-Day Returns Prediction** — Time-Series Forecasting | Oct 2025 – Mar 2026; tag ML Forecasting; summary: “End-to-end AAPL forecasting pipeline using 2013–2026 market data, engineered features, train-only PCA, and LSTM-to-GRU modelling.” Tags: Python, PyTorch, Optuna. Objective: predict next-day AAPL log returns without leakage using a realistic time-based setup. Approach: yfinance market data from 2013–2026; endogenous, exogenous, calendar, lag, and rolling features; train-only StandardScaler and PCA, reducing 285 features to 91 components while retaining 80% variance. Results: Naive, ARIMA, ARIMAX, and XGBoost baselines plus LSTM-to-GRU with Optuna tuning and structured evaluation reporting. Tools: Python, PyTorch, scikit-learn, yfinance, Optuna, PCA, LSTM, GRU. The expanded card shows the same “80% variance retained, 285→91 features” badge.
3. **NVDA News Sentiment Portfolio** — Financial NLP | Oct 2025 – Dec 2025; tag NLP; summary: “Pipeline for collecting, de-duplicating, fine-tuning FinBERT on 300 labelled headlines, and aligning NVDA sentiment to return analysis.” Tags: FinBERT, NewsAPI, yfinance. Objective: analyze alignment between NVDA sentiment and next-day / next-3-day returns. Approach: collect and deduplicate NewsAPI/yfinance headlines, fine-tune FinBERT on 300 manually labelled investor-viewpoint headlines, and align after-hours news to the next NASDAQ trading day. Results: daily mean sentiment and tail-negativity mapped to next-day and next-3-day NVDA returns and abnormal returns. Tools: Python, Hugging Face Transformers, FinBERT, NewsAPI, yfinance. Badge: “300 labelled headlines”.
4. **Walmart Weekly Sales Forecasting** — Retail Forecasting | Dec 2025 – Feb 2026; tag Analytics & Forecasting; summary: “Retail forecasting workflow evaluated with MAE, RMSE, and WAPE across 840 test points, comparing department-level and aggregate planning approaches.” Tags: Pandas, NumPy, Matplotlib. Objective: compare department-level forecasting with aggregate-forecast-deaggregate. Approach: clean and validate multi-year retail sales; implement additive Holt-Winters from scratch with validation tuning across store and department series. Results: MAE, RMSE, WAPE across 840 test points; rebate-contract scenario using horizon-2 forecasts and rolling bias correction. Tools: Python, Pandas, NumPy, Matplotlib, Jupyter Notebook. Badge: “840 test points evaluated”.

The PCA variance badge is duplicated on the Credit Risk card in the current source even though the stock-project detail describes those PCA results. Record this as a source observation for owner review; do not correct or reinterpret portfolio content during the migration without explicit direction.

**Experience**

Intro: “Research and internship experience where I worked on applied ML, time-series imputation, cybersecurity data, and AI-assisted analysis tools.”

- Research Assistant — University of Luxembourg | Oct 2025 – Jan 2026. “Worked on TimeCIM / TSGuard for missing-value imputation in satellite sensor time series, including temporal modelling, structured evaluation, and an LLM-based chatbot using the Groq API for simulation monitoring.”
- ML Intern — Toptech Solutions Private Limited | Feb 2022 – May 2022. “Worked on network intrusion detection, including cybersecurity data preprocessing, model development, and evaluation for attack classification.”
- Research Intern / Visiting Student — École de technologie supérieure | Jul 2021 – Oct 2021. “Worked on reinforcement learning and deep learning methods for network security, resource allocation, faulty-data detection, and self-optimized scheduling.”

**Certifications**

Intro: “Certifications that support my formal and project-based work in machine learning and data science.”

- Machine Learning Specialization — Stanford University / Coursera. “Covers supervised learning, unsupervised learning, model evaluation, neural networks, and practical machine learning workflows.”
- IBM Data Science Specialization — IBM / Coursera. “Applied data science program covering Python, analysis workflows, data visualization, machine learning, and project-based data science practice.”

**Contact**

Heading: “Contact Me”. Copy: “For direct contact or to review my work, use the links below.” The section contains only direct email, LinkedIn, and GitHub links; no form or submission behavior exists.

### Links and local assets

External links in the current page:

- LinkedIn: `https://www.linkedin.com/in/abhijith-senthilkumar/` (appears in About and Contact).
- GitHub profile: `https://github.com/abhi-jith23` (appears in About and Contact).
- Email: `mailto:abhijith.unilu@gmail.com` (appears in About and Contact).
- Resume: relative link `resume.pdf`, with download filename `Abhijith_Senthilkumar_Resume.pdf`.
- Credit Risk project: `https://github.com/abhi-jith23/Credit-Risk-Dashboard`.
- Stock Returns project: `https://github.com/abhi-jith23/StockReturnPrediction`.
- NVDA Sentiment project: `https://github.com/abhi-jith23/Stock-Portfolio-based-on-News-Sentiment`.
- Walmart Forecasting project: `https://github.com/abhi-jith23/Time-Series-Forecast-for-Walmart-Data`.
- Stanford certificate: `https://drive.google.com/file/d/1BipL56-pa_feGGlVp4iWy1qJ16FpW_Dh/view`.
- IBM certificate: `https://drive.google.com/file/d/1f6VuUf7PlmUMuMwyXaSmr3AKzU3gwvSH/view`.
- Internal navigation: `#home`, `#skills`, `#projects`, `#experience`, `#certifications`, `#contact`.

Local asset references in the current document: `img/profile_picture.png`; `fonts/Inter-VariableFont_opsz,wght.ttf`; `fonts/ArchivoBlack-Regular.ttf`; `fonts/InstrumentSerif-Regular.ttf`; `fonts/InstrumentSerif-Italic.ttf`; and `resume.pdf`.

### Current design and interactions

- Palette alternates dark charcoal (`#1f2521`) and light paper (`#f4f4ef`) sections with vivid yellow (`#f2ea4a`) accents, rounded cards, borders, and shadows. Content max width is 1180px; fixed nav token is 58px.
- Body uses Inter, headings Archivo Black, and the large italic profile name Instrument Serif. All fonts are local TTF files.
- Responsive CSS breakpoints are 980px, 860px, and 640px. Skills use three columns on wide screens, two at tablet widths, and one on narrow screens. The nav changes to a menu button at 860px.
- Vanilla JavaScript updates the active navigation item on scroll, resize, and load; toggles the mobile menu and accessible label/`aria-expanded`; closes the menu on nav selection, outside click, and Escape; and toggles each project accordion while updating `aria-expanded` and its label.
- Project details are present in the DOM and collapsed by CSS until toggled. There are no dialogs in the current implementation.
- Existing accessibility features include semantic sections, image alt text, navigation names, labeled menu control, buttons for accordion toggles, and `aria-expanded`. Stage 3 should inspect keyboard focus behavior, landmark/heading structure, reduced-motion preferences, contrast, and axe findings without silently changing existing content/design.

## 4. Migration implementation plan

### Stage 2 — Application foundation

On `feature/devops-foundation`, scaffold Node.js 24 LTS + npm + TypeScript + Express 5 using compatible stable versions resolved and locked in `package-lock.json` (do not guess versions; use `npm ci` after lock creation). Add the specified editor/lint/format configs, `.env.example`, `.dockerignore`, README, AGENTS, CHANGELOG, and docs. Merge `.gitignore` rules while preserving the existing four rules and `/unmarked` exclusion; keep `package-lock.json`, assets, CNAME, resume, tests, and workflows tracked.

Create `scripts/build-frontend.mjs` with an explicit allowlist that removes stale output, creates `dist/public`, and copies `index.html`, `fonts/`, `img/`, and `resume.pdf` without changing their relative paths or bytes. Verify required source files exist and verify copied asset hashes against this baseline. Do not copy CNAME, drafts, `.git`, instructions, docs, tests, secrets, or server source into public output. Compile backend code to `dist/server`.

Implement one Express app under `src/server/`, separated into `app.ts`, `server.ts`, `routes/`, `middleware/`, `config/`, and `utils/`. Importing the app must not listen on a port. Serve only `dist/public`, bind containers to `0.0.0.0`, default local `PORT` to 3000, serve `index.html` at `/`, return proper 404s, and keep stack traces out of public responses. Add graceful SIGTERM/SIGINT handling.

Implement only the specified versioned REST endpoints:

- `GET /api/v1/health` returns no-cache JSON `{ "status": "ok", "service": "personal-webpage" }`.
- `GET /api/v1/version` returns no-cache JSON with service, package version, runtime `APP_ENV`, and build `GIT_COMMIT`.
- Unknown API paths return JSON 404. Do not add profile, projects, contact, database, or other routes.

Validate `PORT`, `HOST`, `NODE_ENV`, `APP_ENV`, `LOG_LEVEL`, `APP_VERSION`, and `GIT_COMMIT` with Zod. Distinguish `NODE_ENV=production` from `APP_ENV=development`. Provide only an explicit local fallback for build metadata; require metadata for deployed builds. Use Helmet compatible with existing inline CSS/JS, Pino and pino-http, hide the Express identification header, disable directory listings, avoid broad unsafe-inline CSP, and never log secrets or personal information. Document OpenAPI 3.1 at `docs/openapi.yaml`.

### Stage 3 — Quality assurance

Add the required npm scripts and tool configs for tsx, ESLint, Prettier, EditorConfig, Vitest, Supertest, and Playwright with axe-core. Lint/format only app and automation code; explicitly exclude the unchanged `index.html` and original assets. Add unit tests for config, build metadata, and error responses; HTTP integration tests for root, health/version, 404s, local image/font/resume delivery, private-file denial, content type, and error redaction; browser tests based on the actual six-section source and its menu, anchors, accordions, links, and assets; axe accessibility checks; and visual regression using the pre-migration references. Compare at desktop 1440×900, tablet 768×1024, and mobile 390×844 using the same browser/fonts and disabled animations. Report pre-existing accessibility issues separately and fail on newly introduced serious or critical regressions.

Implement `verify:content` to compare source and built public content and hashes. Add coverage reporting. `npm run check` runs mandatory non-interactive checks. See the Stage 3 implementation record below for completed work and actual test results.

### Stage 4 — Containerization

Add a multi-stage Dockerfile based on an approved official Node 24 Debian slim image with version and digest pinned after verification. Build with `npm ci`, build static assets, compile TypeScript, and embed app version/source commit. Runtime image contains production dependencies, compiled server, and public assets only; use non-root user, `NODE_ENV=production`, configurable port, exec-form startup, graceful shutdown, and a Node-based health check. Exclude Git metadata, env files, drafts, docs, source tests, and artifacts; add OCI source/version/commit labels. Build `linux/amd64` for Render. Add an unprivileged local `compose.yaml` bound to `127.0.0.1:3000`, with `APP_ENV=local`, restart policy, and health check; no database or extra services.

### Stage 5 — CI/CD and security foundations

Create `.github/workflows/ci-cd.yml` for feature/fix branches, dev/main pushes, and PRs to dev/main. On GitHub-hosted Ubuntu with Node 24 and npm cache, run `npm ci`, format/lint/type/unit/integration/build/browser/accessibility/visual/content checks, build and start the linux/amd64 container, probe API/assets, scan the actual built image with Trivy, and upload useful reports. Stop on mandatory failures, use timeouts and reliable cleanup, use least-privilege read-only token permissions except the GHCR publishing job, and never expose deployment secrets to PR jobs. Pin GitHub Actions to verified full SHAs. Configure CodeQL only if it will not duplicate GitHub default scanning; Dependabot for npm/Docker/Actions targeting dev; and documented `npm audit`/Trivy policy failing actionable HIGH/CRITICAL issues. No automatic dependency merging or forced audit fixes.

Publish only trusted successful `dev` push builds to `ghcr.io/abhi-jith23/personal-webpage`, tagged by full commit SHA. Use `GITHUB_TOKEN` with packages write only for that job. Publish the tested/scanned image, then record its immutable digest, source commit, app version, workflow run ID, and digest reference in a release-candidate artifact. Confirm package visibility with the owner; never publish secrets/private files.

Implement the Render deployment script, optional Dev deployment job, and disabled manual production promotion workflow in this stage. Local validation and the owner setup steps are recorded in [deployment documentation](deployment.md).

### Stage 6 — Development deployment; production kept disabled

Create an image-backed Render Web Service named `personal-webpage-dev` and configure the GitHub `development` environment restricted to dev. Verify a trusted dev push in GitHub Actions, confirm the GHCR publication, and activate Dev deployment after the owner setup. The deployment job polls the requested immutable digest and records the deployment ID, commit, digest, URL and smoke-test results.

Keep `PROD_DEPLOY_ENABLED` unset or false. Production continues on GitHub Pages during the development release. The manual production workflow and its future activation requirements are documented with the deployment setup.

Document how to inspect logs and deploy a known-good immutable digest rollback. Production rollback requires owner authorization; do not silently claim a rollback as successful deployment.

### Stage 7 — Documentation and handover

Keep README, `docs/architecture.md`, `docs/api.md`, OpenAPI, `docs/deployment.md`, `docs/rollback.md`, `docs/troubleshooting.md`, `CHANGELOG.md`, and `AGENTS.md` synchronized with implemented behavior. Include local install/dev/test/Docker commands, endpoints, branch rules, CI gates, Dev setup, production-disabled status, limitations, rollback steps, actual test/deployment evidence, and external setup blockers. Never record fictional results or URLs.

## 5. Risks, boundaries, and owner actions

- **Content preservation:** all website paths and the original bytes are protected by the hashes above. Keep section IDs, copy, links, local font/image paths, download behavior, responsive rules, and existing vanilla interactions. The website source remains unchanged through Stage 3.
- **Production isolation:** GitHub Pages at `asenthilkumar.com` remains the production site. Do not update DNS, Pages settings, CNAME, or production services. The new Render service is development only.
- **External configuration required later:** the owner must provide or configure GitHub Environments/secrets, Render API key/service ID, development app URL, GHCR package visibility, and approvals. No credentials belong in files or images. Keep deploy variables disabled until owner configuration is ready.
- **Node/package choices:** confirm compatible stable versions from authoritative release sources during Stage 2 and commit the lockfile; do not invent versions/digests/action SHAs.
- **Visual baseline limitations:** Chrome 151 and the current host's font rendering are recorded. Use the same browser/fonts for comparisons. The screenshot references cover the initial viewport, not a full-page image.
- **Potential content inconsistency:** the Credit Risk project carries a PCA badge in the current HTML. Preserve it byte-for-byte unless the owner confirms a content correction.
- **Local ignored instructions:** `unmarked/` and the untracked `.gitignore` are user-local and must remain untouched. The plan and screenshot assets are created outside that ignored directory.

## 6. Stage 1 completion record

- Read `unmarked/update_instructions.md` and `unmarked/AGENTS.md` in full.
- Fetched `origin`; latest observed remote ref was `origin/main` at the baseline SHA above.
- Inspected Git status, complete tracked tree, current `index.html`, section text/IDs/links, scripts, CSS breakpoints, local asset paths, resume, and CNAME.
- Captured and reviewed desktop/mobile screenshots and recorded their hashes.
- Created `dev` and `feature/devops-foundation` from the verified baseline. Current branch is `feature/devops-foundation`; `main` remains unchanged.
- No implementation, tests, production deployment, or production configuration changes were performed.

## 7. Stage 2 implementation record

Implemented on `feature/devops-foundation` only. `index.html`, `fonts/`, `img/`, `resume.pdf`, and `CNAME` remain in their original paths and match the Stage 1 hashes above. No production DNS, GitHub Pages settings, or services were changed.

### Foundation delivered

- Added the Node.js 24/npm/TypeScript/Express 5 project manifest and lockfile, Node version file, strict TypeScript config, local environment example, merged ignore rules, Docker build-context exclusions, README, root `AGENTS.md`, and Stage 2 changelog.
- Resolved dependency versions through npm and locked them in `package-lock.json`: Express 5.3.0, Helmet 8.3.0, Pino 10.4.0, pino-http 11.0.0, Zod 4.6.7, TypeScript 7.0.2, tsx 4.23.15, `@types/express` 5.0.6, and `@types/node` 24.19.4. `npm ci` audited 99 packages and reported 0 vulnerabilities.
- Added `scripts/build-frontend.mjs` with an explicit seven-file allowlist: `index.html`, four font files, the profile image, and `resume.pdf`. It removes stale `dist/public`, copies the exact files at their original relative paths, and verifies source/copy SHA-256 equality. CNAME and private/local files are excluded.
- Added build metadata generation. Application version comes from `package.json`; a clean Git commit or explicit full build SHA is recorded. Dirty/non-Git worktrees are marked `local` so the endpoint does not claim that an uncommitted baseline SHA identifies current source. Deployed environments reject local fallback metadata.
- Added an importable Express app factory and a separate HTTP server entry point. The app serves only `dist/public`, binds to configured HOST/PORT, disables `X-Powered-By`, uses Helmet CSP hashes for the existing inline CSS/JS without `unsafe-inline`, and uses Pino/pino-http with request paths stripped of query strings.
- Added validated configuration and structured runtime/build metadata, generic non-leaking error responses, graceful SIGINT/SIGTERM shutdown, JSON 404s for all `/api` paths, and no-cache JSON health/version endpoints.
- Added OpenAPI 3.1 documentation for health/version. No profile/projects/contact routes, contact form, database, React, or production deployment were added.

### Commands and observed verification

- Obtained temporary Node.js `v24.22.3` through npm for verification; the host's default Node installation was not changed.
- `npm ci` under Node 24 — succeeded; 99 packages audited, 0 vulnerabilities reported.
- `npm run build` under Node 24 — succeeded; copied seven public files with hash checks, compiled TypeScript, and generated `dist/build-info.json` with `local-fallback` because this feature worktree is dirty.
- `npm run dev` under Node 24 — started successfully and shut down gracefully with SIGINT. The final command uses the selected `tsx watch` runner. An earlier native Node `--watch` experiment aborted in this mounted workspace on SIGINT, so the dev command was changed and retested.
- `npm start` under Node 24 — started on `0.0.0.0:3000` and shut down gracefully.
- Imported `dist/server/app.js` in a standalone Node process — it exited normally without opening a listener.
- Manual HTTP smoke checks — root, health, and version returned 200; unknown API v1, API v2, and `/api` returned JSON 404; unknown static path returned plain-text 404; profile PNG, font TTF, and resume PDF returned expected content types and byte-identical bodies; package manifest, server source, docs, local instructions, and CNAME were not served. Health/version and API 404 responses included no-store cache headers.
- Checked the root response security headers: `X-Powered-By` is absent; CSP contains the computed inline hashes and no `unsafe-inline` directive. A headless Chrome render of the built root produced the same desktop screenshot hash as the Stage 1 file-based baseline, and the browser DOM showed the active-nav JavaScript ran.
- No Stage 3 unit/integration/e2e/accessibility/visual test suite was added or run. Docker, CI, GHCR, Render, and deployment are later stages and were not attempted.

### Current Git state after Stage 2

- Current branch: `feature/devops-foundation`.
- `main`, `dev`, `feature/devops-foundation`, and fetched `origin/main` still point to baseline `5eaa182f1c5bb1cd96f6fe2621bbfea6e76c34d8`; no commits or pushes were made.
- New Stage 2 application, documentation, and baseline screenshot files remain uncommitted and unstaged on the feature branch.
- The user's untracked `.gitignore` was preserved and extended with Stage 2 ignore rules while retaining its original entries. Per the specification, exceptions mean `unmarked/update_instructions.md` and `unmarked/AGENTS.md` now appear as untracked; they were not edited or staged. `unmarked/personal_webpage_information.md` remains ignored and untouched.
- Generated `node_modules/` and `dist/` are ignored. No production changes or deployment occurred.

## 8. Stage 3 implementation record

Implemented on `feature/devops-foundation`. The original `index.html`, `fonts/`, `img/`, `resume.pdf`, and `CNAME` remain byte-for-byte identical to the recorded source hashes. No production configuration or deployment was changed.

### Quality gates delivered

- Added ESLint flat config, Prettier config/ignore rules, EditorConfig, Vitest/V8 coverage, Supertest, Playwright, and axe-core. `format` and `lint` target migration application, scripts, tests, and configuration; the original website sources/assets are excluded.
- Added unit coverage for runtime config validation, build metadata parsing, and safe public error bodies; HTTP integration coverage for byte-identical HTML, health/version contracts, API and static 404s, static image/font/resume delivery, private-file denial, and stack redaction.
- Added browser coverage for six sections, desktop/mobile navigation, anchors, Escape handling, four project accordions, existing external/resume/certification links, image/font loads, and mobile overflow.
- Added an axe scan with the original page's two existing moderate findings recorded separately: `heading-order` in project details and `region` for the footer. The check fails for new serious/critical findings; no serious/critical findings were found.
- Added desktop/tablet/mobile screenshot checks against fixed initial-viewport references. Added `tests/visual/baselines/tablet-768x1024.png` from the unchanged original page using Google Chrome 151.0.7922.169. All three comparisons passed without rewriting references.
- Added the shared public-file allowlist and `scripts/verify-content.mjs`, which verifies the exact copied file set and source/output SHA-256 hashes.
- Moved TypeScript from 7.0.2 to 6.0.3 because the current stable `typescript-eslint` peer range excludes TypeScript 7. No peer override or forced install was used.

### Commands and observed verification

- `npm ci` with Node.js 24.22.3 — succeeded; 283 packages audited, 0 vulnerabilities.
- `npm audit --omit=dev` with Node.js 24.22.3 — succeeded; 0 production dependency vulnerabilities. The first sandboxed request could not resolve the registry; the retried audit with registry access completed successfully.
- `npm run format:check`, `npm run lint`, and `npm run typecheck` — passed under Node.js 24.22.3.
- `npm run build` — passed; seven public files copied, TypeScript compiled, local fallback build metadata written because the worktree is uncommitted.
- `npm run test:unit` — 15 tests passed.
- `npm run test:integration` — 19 tests passed.
- `npm run test:coverage` — 34 tests passed; 88.63% line coverage, 86.02% statements, 71.18% branches, and 95.23% functions.
- `npm run test:e2e` — 7 browser/accessibility tests passed.
- `npm run test:visual` — desktop 1440×900, tablet 768×1024, and mobile 390×844 comparisons passed in Chrome 151.0.7922.169.
- `npm run check` — passed all formatting, lint, typecheck, build, 34 unit/integration tests, 7 browser/accessibility tests, 3 visual comparisons, and content checks.
- `npm run verify:content`, run by `check` — verified exactly seven public files and their SHA-256 hashes. Source hashes for `index.html`, `CNAME`, the resume, all four fonts, and the profile image still match Stage 1. The new tablet reference hash is `de992baf4ea87389f7ff6457b6234c9da1fe67564dbd45118287c8d6b46a70c2`.

### Current Git and delivery state after Stage 3

- Current branch: `feature/devops-foundation`; HEAD remains baseline `5eaa182f1c5bb1cd96f6fe2621bbfea6e76c34d8`. No commit, push, merge, or pull request was created.
- The Stage 2 and Stage 3 implementation files remain untracked and unstaged, matching the pre-work user state. `unmarked/` contents and the user's existing `.gitignore` remain preserved.
- Docker, CI/CD, GHCR, Render, and all deployment checks belong to later stages and have not been attempted. Production remains on GitHub Pages.
