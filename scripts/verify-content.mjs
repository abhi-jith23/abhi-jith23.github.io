import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicFiles } from './public-files.mjs';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicOutput = join(repositoryRoot, 'dist', 'public');

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

async function listFiles(directory, parent = '') {
  const entries = await readdir(join(directory, parent), { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = parent ? join(parent, entry.name) : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await listFiles(directory, relativePath)));
    } else if (entry.isFile()) {
      files.push(relativePath.split('\\').join('/'));
    }
  }

  return files;
}

const copiedFiles = (await listFiles(publicOutput)).sort();
const expectedFiles = [...publicFiles].sort();

if (JSON.stringify(copiedFiles) !== JSON.stringify(expectedFiles)) {
  throw new Error(
    `Built public file allowlist mismatch. Expected ${expectedFiles.join(', ')}; found ${copiedFiles.join(', ')}.`,
  );
}

for (const relativePath of expectedFiles) {
  const sourcePath = join(repositoryRoot, relativePath);
  const outputPath = join(publicOutput, relativePath);
  const [source, output] = await Promise.all([readFile(sourcePath), readFile(outputPath)]);

  if (sha256(source) !== sha256(output)) {
    throw new Error(`Website content hash mismatch: ${relativePath}`);
  }
}

console.info(`Verified ${expectedFiles.length} website files and SHA-256 hashes.`);
