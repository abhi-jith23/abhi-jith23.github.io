import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageMetadata = JSON.parse(await readFile(join(repositoryRoot, 'package.json'), 'utf8'));
const appVersion = packageMetadata.version;

if (typeof appVersion !== 'string' || appVersion.length === 0) {
  throw new Error('package.json must contain a non-empty version.');
}

let gitCommit = process.env.GIT_COMMIT?.trim();
let source = gitCommit ? 'build' : 'git';

if (!gitCommit) {
  try {
    const headCommit = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
      cwd: repositoryRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();

    const worktreeState = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
      cwd: repositoryRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });

    if (worktreeState.trim().length > 0) {
      gitCommit = 'local';
      source = 'local-fallback';
    } else {
      gitCommit = headCommit;
    }
  } catch {
    gitCommit = 'local';
    source = 'local-fallback';
  }
}

if (source === 'build' && !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(gitCommit)) {
  throw new Error('GIT_COMMIT build metadata must be a hexadecimal commit SHA.');
}

const outputDirectory = join(repositoryRoot, 'dist');
const outputPath = join(outputDirectory, 'build-info.json');
const metadata = {
  appVersion,
  gitCommit,
  source,
};

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
console.info(`Wrote ${outputPath} using ${source} commit metadata.`);
