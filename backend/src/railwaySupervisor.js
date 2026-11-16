import { spawn } from 'node:child_process';

// Run the API and BullMQ worker together when Railway's plan cannot allocate
// a separate worker service. Local Docker Compose still runs them separately.
const children = [
  spawn(process.execPath, ['src/server.js'], { stdio: 'inherit' }),
  spawn(process.execPath, ['src/workers/emailWorker.js'], { stdio: 'inherit' }),
];

let shuttingDown = false;
let exitCode = 0;
let forceExit;

const exits = children.map((child) => new Promise((resolve) => {
  child.once('exit', (code) => resolve(code ?? 1));
  child.once('error', (error) => {
    console.error('Failed to start service process:', error);
    resolve(1);
  });
}));

function stopChildren(signal, code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  exitCode = code;
  forceExit = setTimeout(() => {
    for (const child of children) {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    }
    process.exit(1);
  }, 12000);
  forceExit.unref();
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill(signal);
  }
}

for (const child of children) {
  child.once('exit', (code) => {
    if (!shuttingDown) stopChildren('SIGTERM', code ?? 1);
  });
  child.once('error', () => stopChildren('SIGTERM', 1));
}

process.on('SIGINT', () => stopChildren('SIGINT'));
process.on('SIGTERM', () => stopChildren('SIGTERM'));

await Promise.all(exits);
if (forceExit) clearTimeout(forceExit);
process.exit(exitCode);
