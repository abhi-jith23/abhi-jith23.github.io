import { describe, expect, it } from 'vitest';
import { parseBuildMetadata, parseEnvironment } from '../../src/server/config/env.js';

describe('runtime environment validation', () => {
  it('applies safe local defaults', () => {
    expect(parseEnvironment({})).toEqual({
      PORT: 3000,
      HOST: '0.0.0.0',
      NODE_ENV: 'development',
      APP_ENV: 'local',
      LOG_LEVEL: 'info',
    });
  });

  it('parses a valid deployment configuration and distinguishes runtime from app environment', () => {
    expect(
      parseEnvironment({
        PORT: '8080',
        HOST: '127.0.0.1',
        NODE_ENV: 'production',
        APP_ENV: 'development',
        LOG_LEVEL: 'warn',
      }),
    ).toEqual({
      PORT: 8080,
      HOST: '127.0.0.1',
      NODE_ENV: 'production',
      APP_ENV: 'development',
      LOG_LEVEL: 'warn',
    });
  });

  it.each([
    ['PORT', { PORT: '0' }],
    ['PORT', { PORT: '65536' }],
    ['PORT', { PORT: 'not-a-port' }],
    ['NODE_ENV', { NODE_ENV: 'staging' }],
    ['APP_ENV', { APP_ENV: 'staging' }],
    ['LOG_LEVEL', { LOG_LEVEL: 'verbose' }],
    ['HOST', { HOST: '  ' }],
  ])('rejects an invalid %s value with the variable name in the error', (variable, input) => {
    expect(() => parseEnvironment(input)).toThrow(variable);
  });
});

describe('build metadata handling', () => {
  const commit = 'a'.repeat(40);

  it('accepts metadata supplied by a build', () => {
    expect(
      parseBuildMetadata(
        { appVersion: '0.1.0', gitCommit: commit, source: 'build' },
        'development',
      ),
    ).toEqual({ appVersion: '0.1.0', gitCommit: commit, source: 'build' });
  });

  it('allows a clearly marked local fallback outside deployed environments', () => {
    expect(parseBuildMetadata(undefined, 'local', '0.1.0')).toEqual({
      appVersion: '0.1.0-local',
      gitCommit: 'local',
      source: 'local-fallback',
    });
  });

  it('rejects missing build metadata for deployed environments', () => {
    expect(() => parseBuildMetadata(undefined, 'development', '0.1.0')).toThrow(
      'Build metadata is missing or invalid',
    );
  });

  it('rejects a local fallback in a deployed environment', () => {
    expect(() =>
      parseBuildMetadata(
        { appVersion: '0.1.0-local', gitCommit: 'local', source: 'local-fallback' },
        'production',
      ),
    ).toThrow('Deployed application requires build-provided');
  });

  it('uses a local fallback for malformed metadata only in local/test environments', () => {
    expect(parseBuildMetadata({ appVersion: 7 }, 'test', '0.1.0').source).toBe('local-fallback');
    expect(() => parseBuildMetadata({ appVersion: 7 }, 'production', '0.1.0')).toThrow(
      'Build metadata is missing or invalid',
    );
  });
});
