import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  commitPattern,
  digestFromReference,
  digestPattern,
  renderDeploymentIdPattern,
  renderServiceIdPattern,
  repository,
} from './release-metadata.mjs';

export function verifyDevelopmentRun(run, jobs, workflowId, runId) {
  assert.ok(
    String(run.id) === runId &&
      run.workflow_id === workflowId &&
      run.repository?.full_name === repository &&
      run.head_repository?.full_name === repository &&
      run.event === 'push' &&
      run.head_branch === 'dev' &&
      run.status === 'completed' &&
      run.conclusion === 'success' &&
      commitPattern.test(run.head_sha),
    'The selected run must be a successful CI/CD push to this repository’s dev branch.',
  );
  const developmentJob = jobs.find((job) => job.name === 'Deploy and verify development');
  assert.ok(
    developmentJob?.status === 'completed' &&
      developmentJob.conclusion === 'success' &&
      ['Verify deployed website and REST API', 'Run deployed browser smoke tests'].every((name) =>
        developmentJob.steps?.some((step) => step.name === name && step.conclusion === 'success'),
      ),
    'The selected run must have successfully completed the development deployment and both smoke tests.',
  );
}

export function verifyPromotionRecords(release, deployment, { runId, commit, digest, appVersion }) {
  assert.ok(
    digestPattern.test(digest) &&
      digestFromReference(release.imageReference) === digest &&
      digestPattern.test(release.imageId) &&
      typeof appVersion === 'string' &&
      appVersion.length > 0 &&
      release.appVersion === appVersion,
    'The requested digest or release metadata is invalid.',
  );
  for (const record of [release, deployment]) {
    assert.ok(
      record.repository === repository &&
        record.runId === runId &&
        record.sourceCommit === commit &&
        record.imageDigest === digest &&
        record.imageReference === release.imageReference &&
        record.appVersion === release.appVersion,
      'The release and verified development deployment must match the selected run and digest.',
    );
  }
  assert.ok(
    deployment.environment === 'development' &&
      deployment.httpSmoke === 'success' &&
      deployment.browserSmoke === 'success' &&
      renderServiceIdPattern.test(deployment.serviceId) &&
      renderDeploymentIdPattern.test(deployment.deploymentId),
    'The development artifact must record a valid deployment and both successful smoke checks.',
  );
}

export function verifySourceTree(commit, mainCommit, git) {
  assert.ok(
    commitPattern.test(commit) && commitPattern.test(mainCommit),
    'Invalid Git commit SHA.',
  );
  git(['merge-base', '--is-ancestor', commit, mainCommit]);
  const approvedTree = git(['rev-parse', `${commit}^{tree}`]);
  assert.equal(
    git(['rev-parse', `${mainCommit}^{tree}`]),
    approvedTree,
    'Main source tree differs.',
  );
  return approvedTree;
}

function exec(command, args) {
  return execFileSync(command, args, { encoding: 'utf8', timeout: 60_000 }).trim();
}

function main() {
  const runId = process.env.DEVELOPMENT_RUN_ID;
  const digest = process.env.IMAGE_DIGEST;
  assert.ok(/^[1-9]\d*$/.test(runId) && digestPattern.test(digest), 'Invalid run ID or digest.');
  const workflow = JSON.parse(
    exec('gh', ['api', `repos/${repository}/actions/workflows/ci-cd.yml`]),
  );
  const runPath = `repos/${repository}/actions/runs/${runId}`;
  const run = JSON.parse(exec('gh', ['api', runPath]));
  const jobPages = JSON.parse(
    exec('gh', ['api', '--paginate', '--slurp', `${runPath}/jobs?filter=latest&per_page=100`]),
  );
  verifyDevelopmentRun(
    run,
    jobPages.flatMap((page) => page.jobs),
    workflow.id,
    runId,
  );

  const tree = verifySourceTree(run.head_sha, process.env.GITHUB_SHA, (args) => exec('git', args));
  const { version: appVersion } = JSON.parse(exec('git', ['show', `${run.head_sha}:package.json`]));

  const directory = mkdtempSync(join(tmpdir(), 'personal-webpage-promotion-'));
  try {
    exec('gh', [
      'run',
      'download',
      runId,
      '--repo',
      repository,
      '--name',
      'release-candidate',
      '--name',
      'development-deployment',
      '--dir',
      directory,
    ]);
    const release = JSON.parse(
      readFileSync(join(directory, 'release-candidate', 'release-candidate.json'), 'utf8'),
    );
    const deployment = JSON.parse(
      readFileSync(
        join(directory, 'development-deployment', 'development-deployment.json'),
        'utf8',
      ),
    );
    verifyPromotionRecords(release, deployment, {
      runId,
      commit: run.head_sha,
      digest,
      appVersion,
    });
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `reference=${release.imageReference}\nimage-id=${release.imageId}\ncommit=${run.head_sha}\ntree=${tree}\ndevelopment-service-id=${deployment.serviceId}\n`,
    );
    console.info(`Verified development run ${runId} for ${release.imageReference}.`);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

if (import.meta.main) main();
