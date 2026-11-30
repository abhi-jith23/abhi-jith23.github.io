# Deployment rollback

If a deployment's smoke test fails, treat the workflow as failed. Record the failed deployment ID and smoke output from the Actions summary and inspect the Render Events and application logs. The summary includes the previously live deploy ID when Render reports one.

1. Identify the most recent deployment that passed both HTTP and browser smoke tests. Use the verified deployment artifact or, for a later production release, the production run summary. Match its service, deploy ID, commit, and immutable image digest with the Render deployment history.
2. Confirm that GHCR still serves the known-good digest and that Render can pull it. Keep verified images available for rollback.
3. In the matching Render service, use the Rollback option for the known-good deployment. Alternatively for Dev, submit its exact image digest using the Render deployment API. Production rollback requires explicit owner authorization.
4. Wait for Render to report the rollback live. Repeat the website, HTTP API and browser smoke checks against the expected environment and previous commit. Record the rollback deployment ID, digest, and verification result separately from the failed deployment.

[Render rollbacks](https://render.com/docs/rollbacks) · [Render deployment API](https://api-docs.render.com/reference/create-deploy)
