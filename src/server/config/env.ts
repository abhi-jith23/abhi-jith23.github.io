import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  HOST: z.string().trim().min(1).default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_ENV: z.enum(['local', 'development', 'production', 'test']).default('local'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type AppEnvironment = z.infer<typeof environmentSchema>;
export type ApplicationEnvironment = AppEnvironment['APP_ENV'];

export interface BuildMetadata {
  appVersion: string;
  gitCommit: string;
  source: 'build' | 'git' | 'local-fallback';
}

interface PackageMetadata {
  version?: unknown;
}

function readPackageVersion(rootDirectory: string): string {
  try {
    const packageFile = resolve(rootDirectory, 'package.json');
    const packageMetadata = JSON.parse(readFileSync(packageFile, 'utf8')) as PackageMetadata;
    if (typeof packageMetadata.version === 'string' && packageMetadata.version.length > 0) {
      return packageMetadata.version;
    }
  } catch {
    // The local fallback below remains explicit if package metadata is unavailable.
  }

  return 'local';
}

export function parseEnvironment(input: NodeJS.ProcessEnv): AppEnvironment {
  const parsedEnvironment = environmentSchema.safeParse(input);

  if (!parsedEnvironment.success) {
    const invalidNames = parsedEnvironment.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(
      `Invalid environment configuration for: ${[...new Set(invalidNames)].join(', ')}`,
    );
  }

  return Object.freeze(parsedEnvironment.data);
}

export function parseBuildMetadata(
  value: unknown,
  appEnvironment: ApplicationEnvironment,
  fallbackVersion = 'local',
): BuildMetadata {
  const metadata =
    typeof value === 'object' && value !== null ? (value as Partial<BuildMetadata>) : {};

  if (
    typeof metadata.appVersion === 'string' &&
    metadata.appVersion.length > 0 &&
    typeof metadata.gitCommit === 'string' &&
    metadata.gitCommit.length > 0 &&
    (metadata.source === 'build' ||
      metadata.source === 'git' ||
      metadata.source === 'local-fallback')
  ) {
    if (
      appEnvironment !== 'local' &&
      appEnvironment !== 'test' &&
      metadata.source === 'local-fallback'
    ) {
      throw new Error(
        'Deployed application requires build-provided APP_VERSION and GIT_COMMIT metadata.',
      );
    }

    return metadata as BuildMetadata;
  }

  if (appEnvironment !== 'local' && appEnvironment !== 'test') {
    throw new Error('Build metadata is missing or invalid for a deployed application.');
  }

  return {
    appVersion: `${fallbackVersion}-local`,
    gitCommit: 'local',
    source: 'local-fallback',
  };
}

export function readBuildMetadata(
  appEnvironment: ApplicationEnvironment,
  rootDirectory = process.cwd(),
): BuildMetadata {
  const metadataPath = resolve(rootDirectory, 'dist', 'build-info.json');
  const packageVersion = readPackageVersion(rootDirectory);

  try {
    const value: unknown = JSON.parse(readFileSync(metadataPath, 'utf8'));
    return parseBuildMetadata(value, appEnvironment, packageVersion);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.startsWith('Deployed application requires') ||
        error.message.startsWith('Build metadata is missing'))
    ) {
      throw error;
    }

    if (appEnvironment !== 'local' && appEnvironment !== 'test') {
      throw new Error('Build metadata is missing or invalid for a deployed application.');
    }

    return parseBuildMetadata(undefined, appEnvironment, packageVersion);
  }
}

export const env: AppEnvironment = parseEnvironment(process.env);
export const buildMetadata = Object.freeze(readBuildMetadata(env.APP_ENV));
