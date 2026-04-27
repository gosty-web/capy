import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const electron = process.platform === 'win32' ? 'electron.cmd' : 'electron';
const url = 'http://127.0.0.1:5173';

function run(command, args, env = process.env) {
  return spawn(command, args, { stdio: 'inherit', shell: false, env });
}

async function waitForVite() {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error('Vite dev server did not become ready.');
}

const vite = run(npm, ['run', 'dev', '--', '--port', '5173']);

try {
  await waitForVite();
  await new Promise((resolve, reject) => {
    const build = run(npm, ['run', 'electron:build']);
    build.on('exit', (code) => (code === 0 ? resolve(undefined) : reject(new Error(`electron build exited with ${code}`))));
  });
  const app = run(electron, ['.'], { ...process.env, VITE_DEV_SERVER_URL: url });
  app.on('exit', () => vite.kill());
} catch (error) {
  vite.kill();
  throw error;
}
