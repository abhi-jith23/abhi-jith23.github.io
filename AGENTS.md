# Coding Agent Instructions

## Requirements and repository context

- Read `unmarked/update_instructions.md` before major work. Treat it as the migration specification.
- Read this README and relevant architecture/API/deployment documentation before changing the application.
- The historical `unmarked/personal_webpage_information.md` may be outdated. The latest `index.html` and the recorded source hashes are the content source of truth.

## Git and scope

- Inspect `git status` before modifying files and preserve all untracked user work.
- Work on an appropriate `feature/*` or `fix/*` branch. Never modify `main` for this migration.
- Integrate into `dev` only through a pull request; do not merge without owner approval.
- Keep changes focused on the requested implementation stage and record decisions and limitations.

## Website preservation

- Preserve all existing website copy, project/experience/certification details, links, images, fonts, resume, section IDs, anchors, responsive layout, accessibility, and vanilla JavaScript interactions.
- Do not redesign the page, add a contact form, add a database, or migrate it to React in this phase.
- Keep website source files in their original paths and do not automatically lint, format, minify, or optimize them.
- Confirm source and built website hashes when changing the application build.

## Security, validation, and delivery

- Never expose secrets or private files. Do not serve the repository root or put credentials in client code, images, or logs.
- Run relevant validation before claiming success; report actual command output and any failure or limitation.
- Never deploy production, change production DNS/GitHub Pages settings, force-push, or rewrite history without explicit authorization.
- Development deployment follows the approved CI/CD pipeline. Production requires owner approval and must remain disabled until explicitly activated.
- Keep README, architecture/API/deployment documentation, and CHANGELOG synchronized with actual behavior.
