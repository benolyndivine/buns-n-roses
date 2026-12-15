import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(rootDir, 'dist');
const iosWwwDir = resolve(rootDir, 'ios', 'BunsNRoses', 'www');

if (!existsSync(distDir)) {
  console.error('dist/ folder not found. Run "npm run build" first.');
  process.exit(1);
}

rmSync(iosWwwDir, { recursive: true, force: true });
mkdirSync(iosWwwDir, { recursive: true });
cpSync(distDir, iosWwwDir, { recursive: true });

console.log(`Synced web bundle from ${distDir} -> ${iosWwwDir}`);
