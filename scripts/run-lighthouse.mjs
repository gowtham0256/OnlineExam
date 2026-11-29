import { spawn } from 'node:child_process';
import http from 'node:http';
import { chromium } from '@playwright/test';

const PORT = 4175;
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
          if (Date.now() - start > timeoutMs) reject(new Error('Preview server timeout'));
          else setTimeout(attempt, 250);
        });
    };
    attempt();
  });
}

const chromePath = chromium.executablePath();
const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT)],
  { stdio: 'ignore' }
);

let exitCode = 1;
try {
  await waitForServer(URL);
  const rawJson = await new Promise((resolve, reject) => {
    const child = spawn(
      'npx',
      [
        '--yes',
        'lighthouse',
        URL,
        '--output=json',
        '--quiet',
        '--only-categories=performance,accessibility,best-practices,seo',
        '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
      ],
      {
        env: { ...process.env, CHROME_PATH: chromePath },
        shell: process.platform === 'win32',
      }
    );
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => {
      out += d.toString();
    });
    child.stderr.on('data', (d) => {
      err += d.toString();
    });
    child.on('close', (code) => {
      if (code === 0 && out.trim()) resolve(out);
      else reject(new Error(`Lighthouse failed (${code}): ${err}`));
    });
  });

  const report = JSON.parse(rawJson);
  const scores = {
    performance: Math.round((report.categories.performance?.score || 0) * 100),
    accessibility: Math.round((report.categories.accessibility?.score || 0) * 100),
    bestPractices: Math.round((report.categories['best-practices']?.score || 0) * 100),
    seo: Math.round((report.categories.seo?.score || 0) * 100),
  };
  process.stdout.write(JSON.stringify(scores, null, 2) + '\n');
  exitCode = 0;
} finally {
  server.kill('SIGTERM');
  setTimeout(() => process.exit(exitCode), 150);
}
