import { spawn } from 'node:child_process';

const vite = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', '5173'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

const electronLauncher = spawn(
  'npx',
  [
    'wait-on',
    'http://127.0.0.1:5173',
    '&&',
    'npx',
    'tsc',
    '-p',
    'tsconfig.electron.json',
    '&&',
    'npx',
    'electron',
    '.',
  ],
  {
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      ELECTRON_DEV: '1',
      VITE_DEV_SERVER_URL: 'http://127.0.0.1:5173',
    },
  },
);

function shutdown() {
  vite.kill('SIGTERM');
  electronLauncher.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
electronLauncher.on('exit', (code) => {
  vite.kill('SIGTERM');
  process.exit(code ?? 0);
});
