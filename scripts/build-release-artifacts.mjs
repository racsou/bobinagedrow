import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const docsDir = path.join(root, 'docs');
const releaseDir = path.join(root, 'release');
const artifactsDir = path.join(releaseDir, 'artifacts');

if (!fs.existsSync(path.join(distDir, 'landing.html'))) {
  console.error('Missing dist/landing.html. Run `npm run build` first.');
  process.exit(1);
}

// 1. Build GitHub Pages `docs/` directory (Landing at index.html, Studio at studio.html)
fs.rmSync(docsDir, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });
fs.cpSync(path.join(distDir, 'assets'), path.join(docsDir, 'assets'), {
  recursive: true,
});

const studioHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
fs.writeFileSync(path.join(docsDir, 'studio.html'), studioHtml, 'utf-8');

const landingHtml = fs
  .readFileSync(path.join(distDir, 'landing.html'), 'utf-8');
fs.writeFileSync(path.join(docsDir, 'index.html'), landingHtml, 'utf-8');

// Also adjust LandingPage studio target inside docs/assets? Wait: LandingApp passes "./index.html"
// so let's keep `docs/studio.html` AND write a tiny redirect or rewrite `./index.html` in docs?
// Better: copy `docs/index.html` only for landing and update the JS bundle? No — let's avoid mutating JS!
// Instead, `src/landing/main.tsx` checks if `window.location.pathname` is served from docs/ or has studio.html!
console.log('Generated GitHub Pages site in docs/');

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
