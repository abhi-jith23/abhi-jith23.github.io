import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deployToRender, validateDeploymentConfig } from '../../scripts/deploy-render.mjs';
import { imageRepository, repository } from '../../scripts/release-metadata.mjs';
import {
  verifyDevelopmentRun,
  verifyPromotionRecords,
  verifySourceTree,
} from '../../scripts/verify-promotion.mjs';

const digest = `sha256:${'a'.repeat(64)}`;
const imageReference = `${imageRepository}@${digest}`;
const env = {
  APP_ENV: 'development',
  RENDER_SERVICE_ID: 'srv-testdev',
  RENDER_API_KEY: 'fake-api-key',
  APP_BASE_URL: 'https://personal-webpage-dev.onrender.com',
  IMAGE_REFERENCE: imageReference,
};
const deploymentConfig = validateDeploymentConfig(env);
const renderService = {
  id: env.RENDER_SERVICE_ID,
  type: 'web_service',
  name: 'personal-webpage-dev',
  autoDeployTrigger: 'off',
  imagePath: `${imageRepository}:commit`,
  serviceDetails: { url: env.APP_BASE_URL },
};
const liveDeployment = {
  id: 'dep-new',
  status: 'live',
  image: { ref: imageReference, sha: digest },
};

function mockRender(states, { service = renderService, createResponse, timeoutMs } = {}) {
  const calls = [];
  const outputs = {};
  let time = 0;
  return {
    calls,
    outputs,
    dependencies: {
      timeoutMs,
      now: () => time,
      delay: async (duration) => {
        time += duration;
      },
      output: (name, value) => {
        outputs[name] = value;
      },
      request: async (url, options) => {
        const endpoint = new URL(url);
        assert.equal(endpoint.origin, 'https://api.render.com');
        assert.equal(options.headers.Authorization, 'Bearer fake-api-key');
        assert.equal(options.redirect, 'error');
        calls.push({ path: endpoint.pathname, method: options.method, body: options.body });
        switch (endpoint.pathname) {
          case '/v1/services/srv-testdev':
            return Response.json(service);
          case '/v1/services/srv-testdev/deploys':
            return options.method === 'POST'
              ? (createResponse ??
                  Response.json({ id: 'dep-new', status: 'queued' }, { status: 202 }))
              : Response.json([{ deploy: { id: 'dep-prior', status: 'live' } }]);
          case '/v1/services/srv-testdev/deploys/dep-new': {
            const state = states.shift();
            assert.ok(state, 'Unexpected additional poll');
            return state instanceof Response ? state : Response.json(state);
          }
          default:
            assert.fail('Unexpected Render endpoint');
        }
      },
    },
  };
}

test('requires an approved digest reference, HTTPS, and distinct production service', () => {
  assert.throws(
    () => validateDeploymentConfig({ ...env, IMAGE_REFERENCE: `${imageRepository}:latest` }),
    /immutable image reference/,
  );
  assert.throws(
    () => validateDeploymentConfig({ ...env, APP_BASE_URL: 'http://example.com' }),
    /HTTPS origin/,
  );
  assert.throws(
    () =>
      validateDeploymentConfig({
        ...env,
        APP_ENV: 'production',
        DEVELOPMENT_SERVICE_ID: env.RENDER_SERVICE_ID,
      }),
    /separate Render service/,
  );
});

test('submits the exact digest once, retries transient polling, and waits until live', async () => {
  const render = mockRender([
    { id: 'dep-new', status: 'queued' },
    new Response('', { status: 503 }),
    liveDeployment,
  ]);
  assert.equal(await deployToRender(deploymentConfig, render.dependencies), 'dep-new');
  assert.deepEqual(render.outputs, {
    'deployment-id': 'dep-new',
    'previous-deployment-id': 'dep-prior',
  });
  assert.deepEqual(
    render.calls.filter(({ method }) => method === 'POST').map(({ body }) => JSON.parse(body)),
    [{ imageUrl: imageReference }],
  );
  assert.equal(render.calls.filter(({ path }) => path.endsWith('/dep-new')).length, 3);
});

test('refuses a service configured for source auto-deploy before issuing a POST', async () => {
  const render = mockRender([], { service: { ...renderService, autoDeployTrigger: 'commit' } });
  await assert.rejects(
    deployToRender(deploymentConfig, render.dependencies),
    /auto-deploy setting/,
  );
  assert.ok(render.calls.every(({ method }) => method === 'GET'));
});

test('does not retry a Render POST with an uncertain outcome', async () => {
  const render = mockRender([], { createResponse: new Response('', { status: 503 }) });
  await assert.rejects(deployToRender(deploymentConfig, render.dependencies), /POST.*503/);
  assert.equal(render.calls.filter(({ method }) => method === 'POST').length, 1);
});

test('rejects Render failure, cancellation, and a live deployment with the wrong image', async () => {
  for (const status of ['pre_deploy_failed', 'update_failed', 'canceled', 'deactivated']) {
    const render = mockRender([{ id: 'dep-new', status }]);
    await assert.rejects(
      deployToRender(deploymentConfig, render.dependencies),
      /ended in a failure/,
    );
  }
  const render = mockRender([{ ...liveDeployment, image: { ref: imageReference, sha: 'other' } }]);
  await assert.rejects(deployToRender(deploymentConfig, render.dependencies), /different image/);
});

test('fails when a deployment has not gone live before the deadline', async () => {
  const render = mockRender([{ id: 'dep-new', status: 'queued' }], { timeoutMs: 1000 });
  await assert.rejects(deployToRender(deploymentConfig, render.dependencies), /timed out/);
  assert.equal(render.outputs['deployment-id'], 'dep-new');
});

const runId = '42';
const commit = 'b'.repeat(40);
const trustedRun = {
  id: 42,
  workflow_id: 9,
  repository: { full_name: repository },
  head_repository: { full_name: repository },
  event: 'push',
  head_branch: 'dev',
  status: 'completed',
  conclusion: 'success',
  head_sha: commit,
};
const deploymentJob = {
  name: 'Deploy and verify development',
  status: 'completed',
  conclusion: 'success',
  steps: [
    { name: 'Verify deployed website and REST API', conclusion: 'success' },
    { name: 'Run deployed browser smoke tests', conclusion: 'success' },
  ],
};
const release = {
  repository,
  runId,
  sourceCommit: commit,
  appVersion: '0.1.0',
  imageDigest: digest,
  imageReference,
  imageId: `sha256:${'c'.repeat(64)}`,
};
const deployment = {
  ...release,
  serviceId: 'srv-testdev',
  deploymentId: 'dep-new',
  environment: 'development',
  httpSmoke: 'success',
  browserSmoke: 'success',
};

test('requires a successful trusted Dev push and two successful smoke steps', () => {
  verifyDevelopmentRun(trustedRun, [deploymentJob], 9, runId);
  for (const changes of [
    { workflow_id: 10 },
    { head_branch: 'main' },
    { event: 'pull_request' },
    { head_repository: { full_name: 'fork/example' } },
    { conclusion: 'failure' },
  ]) {
    assert.throws(
      () => verifyDevelopmentRun({ ...trustedRun, ...changes }, [deploymentJob], 9, runId),
      /successful CI\/CD push/,
    );
  }
  assert.throws(
    () => verifyDevelopmentRun(trustedRun, [{ ...deploymentJob, steps: [] }], 9, runId),
    /both smoke tests/,
  );
});

test('requires release and deployment records to agree with the requested digest and run', () => {
  const input = { runId, commit, digest, appVersion: '0.1.0' };
  verifyPromotionRecords(release, deployment, input);
  assert.throws(
    () => verifyPromotionRecords(release, { ...deployment, runId: '40' }, input),
    /must match/,
  );
  assert.throws(
    () => verifyPromotionRecords(release, { ...deployment, browserSmoke: 'skipped' }, input),
    /successful smoke checks/,
  );
  assert.throws(
    () => verifyPromotionRecords(release, deployment, { ...input, digest: release.imageId }),
    /invalid/,
  );
  assert.throws(
    () => verifyPromotionRecords(release, deployment, { ...input, appVersion: '0.2.0' }),
    /invalid/,
  );
});

test('requires the tested commit to be an ancestor of main and both source trees to match', () => {
  const main = 'd'.repeat(40);
  const tree = 'e'.repeat(40);
  const visited = [];
  assert.equal(
    verifySourceTree(commit, main, (args) => {
      visited.push(args);
      return tree;
    }),
    tree,
  );
  assert.deepEqual(visited[0], ['merge-base', '--is-ancestor', commit, main]);
  assert.throws(
    () =>
      verifySourceTree(commit, main, (args) => {
        if (args[0] === 'merge-base') throw new Error('No ancestry');
        return tree;
      }),
    /No ancestry/,
  );
  assert.throws(
    () => verifySourceTree(commit, main, (args) => (args[1] === `${main}^{tree}` ? 'other' : tree)),
    /source tree differs/,
  );
});
