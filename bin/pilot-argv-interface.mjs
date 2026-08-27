#!/usr/bin/env node

import { spawn } from 'node:child_process';

const cli = new URL('./base64-decoded-size.mjs', import.meta.url);
const child = spawn(process.execPath, [cli.pathname, ...process.argv.slice(2)], {
  cwd: process.cwd(),
  stdio: 'inherit',
});
child.once('error', () => process.exit(1));
child.once('exit', (status, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(status ?? 1);
});
