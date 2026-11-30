import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicFiles } from './public-files.mjs';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicOutput = join(repositoryRoot, 'dist', 'public');

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

await rm(publicOutput, { recursive: true, force: true });
await mkdir(publicOutput, { recursive: true });

for (const relativePath of publicFiles) {
  const sourcePath = join(repositoryRoot, relativePath);
  const destinationPath = join(publicOutput, relativePath);

  let sourceStats;
  try {
    sourceStats = await stat(sourcePath);
  } catch {
    throw new Error(`Required public website file is missing: ${relativePath}`);
  }

  if (!sourceStats.isFile()) {
    throw new Error(`Required public website path is not a file: ${relativePath}`);
  }

  await mkdir(dirname(destinationPath), { recursive: true });
  await copyFile(sourcePath, destinationPath);

  const [sourceHash, copiedHash] = await Promise.all([
    readFile(sourcePath).then(sha256),
    readFile(destinationPath).then(sha256),
  ]);

  if (sourceHash !== copiedHash) {
    throw new Error(`Public website copy failed hash verification: ${relativePath}`);
  }
}

console.info(`Built ${publicFiles.length} public website files in dist/public.`);
