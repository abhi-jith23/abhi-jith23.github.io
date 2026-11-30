import { appendFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  digestFromReference,
  imageRepository,
  renderDeploymentIdPattern,
  renderServiceIdPattern,
} from './release-metadata.mjs';

const environments = {
  development: 'personal-webpage-dev',
  production: 'personal-webpage-prod',
};
const inProgress = new Set([
  'created',
  'queued',
  'build_in_progress',
  'pre_deploy_in_progress',
  'update_in_progress',
]);
const renderApi = 'https://api.render.com/v1';

export function validateDeploymentConfig(env) {
  const environment = env.APP_ENV;
  const serviceId = env.RENDER_SERVICE_ID;
  const imageReference = env.IMAGE_REFERENCE;
  const serviceName = Object.hasOwn(environments, environment) && environments[environment];
  if (!serviceName || !renderServiceIdPattern.test(serviceId) || !env.RENDER_API_KEY?.trim()) {
    throw new Error('Set APP_ENV, RENDER_SERVICE_ID and RENDER_API_KEY for the Render deployment.');
  }
  if (
    environment === 'production' &&
    (!renderServiceIdPattern.test(env.DEVELOPMENT_SERVICE_ID) ||
      serviceId === env.DEVELOPMENT_SERVICE_ID)
  ) {
    throw new Error('Production requires a separate Render service from the verified Dev service.');
  }
  const url = URL.parse(env.APP_BASE_URL ?? '');
  if (url?.protocol !== 'https:' || url.href !== `${url.origin}/` || url.username || url.password) {
    throw new Error('APP_BASE_URL must be an HTTPS origin for the target Render service.');
  }
  return {
    serviceId,
    serviceName,
    appBaseURL: url.origin,
    imageReference,
    digest: digestFromReference(imageReference),
    apiKey: env.RENDER_API_KEY,
  };
}

export async function deployToRender(
  config,
  {
    request = fetch,
    delay = sleep,
    now = Date.now,
    timeoutMs = 20 * 60 * 1000,
    output = () => {},
  } = {},
) {
  const servicePath = `/services/${config.serviceId}`;
  const deploymentsPath = `${servicePath}/deploys`;

  async function call(path, { body, retryable = false, timeout = 15_000 } = {}) {
    const method = body ? 'POST' : 'GET';
    let response;
    try {
      response = await request(`${renderApi}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
          ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body && JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
      });
    } catch {
      if (retryable) return undefined;
      throw new Error(
        `Render ${method} request failed. Check the service activity before retrying.`,
      );
    }
    if (retryable && (response.status === 429 || response.status >= 500)) return undefined;
    if (!response.ok) throw new Error(`Render ${method} request returned HTTP ${response.status}.`);
    try {
      return await response.json();
    } catch {
      throw new Error(`Render ${method} response was not valid JSON.`);
    }
  }

  const service = await call(servicePath);
  const configuredImage = service.imagePath ?? '';
  if (
    service.id !== config.serviceId ||
    service.name !== config.serviceName ||
    service.type !== 'web_service' ||
    (service.autoDeployTrigger ?? (service.autoDeploy === 'no' ? 'off' : undefined)) !== 'off' ||
    ![imageRepository + ':', imageRepository + '@'].some((prefix) =>
      configuredImage.startsWith(prefix),
    ) ||
    URL.parse(service.serviceDetails?.url ?? '')?.origin !== config.appBaseURL
  ) {
    throw new Error('Render service identity, image source, auto-deploy setting, or URL is wrong.');
  }

  const previous = await call(`${deploymentsPath}?status=live&limit=1`);
  if (!Array.isArray(previous)) throw new Error('Render did not return the deployment list.');
  const lastLive = previous.find(({ deploy }) => deploy?.status === 'live')?.deploy;
  if (renderDeploymentIdPattern.test(lastLive?.id)) output('previous-deployment-id', lastLive.id);

  const deploy = await call(deploymentsPath, { body: { imageUrl: config.imageReference } });
  if (!renderDeploymentIdPattern.test(deploy.id)) {
    throw new Error('Render did not return a deployment ID. Check the service activity.');
  }
  output('deployment-id', deploy.id);
  const deadline = now() + timeoutMs;
  let lastStatus;
  while (now() < deadline) {
    const state = await call(`${deploymentsPath}/${deploy.id}`, {
      retryable: true,
      timeout: Math.min(15_000, deadline - now()),
    });
    if (now() >= deadline) break;
    if (state) {
      if (state.id !== deploy.id) throw new Error('Render returned a different deployment ID.');
      if (state.status === 'live') {
        if (
          state.image?.ref !== config.imageReference ||
          ![config.digest, config.digest.slice('sha256:'.length)].includes(state.image.sha)
        ) {
          throw new Error('Render went live with a different image reference or digest.');
        }
        console.info(`Render deployment ${deploy.id} is live at ${config.appBaseURL}.`);
        return deploy.id;
      }
      if (!inProgress.has(state.status)) {
        throw new Error(`Render deployment ${deploy.id} ended in a failure or unknown state.`);
      }
      if (lastStatus !== state.status) {
        console.info(`Render deployment ${deploy.id}: ${state.status}.`);
        lastStatus = state.status;
      }
    }
    await delay(Math.max(0, Math.min(10_000, deadline - now())));
  }
  throw new Error(`Render deployment ${deploy.id} timed out. Check the service activity.`);
}

if (import.meta.main) {
  const config = validateDeploymentConfig(process.env);
  await deployToRender(config, {
    output(name, value) {
      if (process.env.GITHUB_OUTPUT)
        appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
    },
  });
}
