import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const landingDistDir = path.join(root, 'landing', 'dist');
const docsDir = path.join(root, 'docs');
const releaseDir = path.join(root, 'release');
const artifactsDir = path.join(releaseDir, 'artifacts');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Missing dist/index.html. Run `npm run build` first.');
  process.exit(1);
}

if (!fs.existsSync(path.join(landingDistDir, 'index.html'))) {
  console.error('Missing landing/dist/index.html. Run `npm run landing:build` first.');
  process.exit(1);
}

// 1. Build GitHub Pages `docs/` directory:
//    - docs/index.html -> React Landing Page (from landing/dist/)
//    - docs/studio/    -> Web Studio App (from dist/)
fs.rmSync(docsDir, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });
fs.cpSync(landingDistDir, docsDir, { recursive: true });
fs.cpSync(distDir, path.join(docsDir, 'studio'), { recursive: true });
console.log('Generated GitHub Pages site in docs/ (React Landing + ./studio/)');

// 2. Package Web Release zip (dist/) + collect Desktop & Android artifacts into release/artifacts/
fs.mkdirSync(artifactsDir, { recursive: true });
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
const version = pkg.version || '1.0.0';

const webZipPath = path.join(artifactsDir, `stator-designer-v${version}-web.zip`);
fs.rmSync(webZipPath, { force: true });
const zipRes = spawnSync('zip', ['-r', '-q', webZipPath, '.'], {
  cwd: distDir,
  stdio: 'inherit',
});
if (zipRes.status === 0) {
  console.log(`Packaged Web release: ${webZipPath}`);
}

const apkSrc = path.join(
  root,
  'android',
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk',
);
if (fs.existsSync(apkSrc)) {
  const apkDst = path.join(
    artifactsDir,
    `stator-designer-v${version}-android-debug.apk`,
  );
  fs.copyFileSync(apkSrc, apkDst);
  console.log(`Copied Android APK: ${apkDst}`);
}

if (fs.existsSync(releaseDir)) {
  for (const entry of fs.readdirSync(releaseDir)) {
    if (
      entry.endsWith('.AppImage') ||
      entry.endsWith('.deb') ||
      entry.endsWith('.exe') ||
      entry.endsWith('.zip')
    ) {
      const src = path.join(releaseDir, entry);
      const dst = path.join(artifactsDir, entry);
      fs.copyFileSync(src, dst);
      console.log(`Collected Desktop artifact: ${dst}`);
    }
  }
}
