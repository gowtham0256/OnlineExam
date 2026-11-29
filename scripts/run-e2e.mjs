import { spawn } from 'node:child_process';
import http from 'node:http';

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}`;

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error(`Timed out waiting for ${url}`));
          } else {
            setTimeout(attempt, 250);
          }
        });
    };
    attempt();
  });
}

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT)],
  { stdio: 'ignore' }
);

let exitCode = 1;
try {
  await waitForServer(URL);
  const args = process.argv.slice(2);
  const pwArgs = args.length > 0 ? ['playwright', 'test', ...args] : ['playwright', 'test', '--project=chromium'];

  exitCode = await new Promise((resolve) => {
    const runner = spawn('npx', pwArgs, {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    runner.on('close', (code) => resolve(code ?? 1));
  });
} finally {
  server.kill('SIGTERM');
  setTimeout(() => process.exit(exitCode), 150);
}
