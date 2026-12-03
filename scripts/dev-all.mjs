import { spawn } from 'node:child_process';

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const serverProc = spawn(npmCmd, ['run', 'dev:server'], {
  stdio: 'inherit',
});

const viteProc = spawn(npmCmd, ['run', 'dev'], {
  stdio: 'inherit',
});

function shutdown() {
  serverProc.kill('SIGTERM');
  viteProc.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
