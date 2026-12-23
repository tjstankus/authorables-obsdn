// Copies the built plugin into a vault.
//
//   npm run install:vault -- /path/to/vault
//   AUTHORABLES_VAULT=/path/to/vault npm run install:vault

import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = path.dirname(import.meta.dirname);
const pluginFiles = ['main.js', 'manifest.json'];

const vaultDir = process.argv[2] ?? process.env.AUTHORABLES_VAULT;
if (!vaultDir) {
  console.error('Usage: npm run install:vault -- /path/to/vault');
  process.exit(64);
}

const target = path.join(vaultDir, '.obsidian', 'plugins', 'authorables');
await mkdir(target, { recursive: true });
await Promise.all(
  pluginFiles.map((file) => copyFile(path.join(root, file), path.join(target, file))),
);
console.log(`Installed to ${target}`);
