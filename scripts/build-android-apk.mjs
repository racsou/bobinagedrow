import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const androidDir = path.resolve(process.cwd(), 'android');
const gradlew = path.join(
  androidDir,
  process.platform === 'win32' ? 'gradlew.bat' : 'gradlew',
);

if (!fs.existsSync(gradlew)) {
  console.error('Android project is not initialized yet. Run `npx cap add android` first.');
  process.exit(1);
}

const env = { ...process.env };
if (!env.JAVA_HOME && fs.existsSync('/opt/android-studio/jbr')) {
  env.JAVA_HOME = '/opt/android-studio/jbr';
}

const result = spawnSync(gradlew, ['assembleDebug'], {
  cwd: androidDir,
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const apkPath = path.join(
  androidDir,
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk',
);
console.log(`\nAndroid debug APK built at: ${apkPath}`);
