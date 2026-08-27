#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const cli = new URL('./base64-decoded-size.mjs', import.meta.url);
const args = process.argv.slice(2);
let forwarded = [];

if (args.length > 0) {
  const input = path.join(process.cwd(), 'pilot-input.b64');
  await writeFile(input, args[0]);
  forwarded = [input, ...args.slice(1)];
}

const child = spawn(process.execPath, [cli.pathname, ...forwarded], {
  cwd: process.cwd(),
  stdio: 'inherit',
});
child.once('error', () => process.exit(1));
child.once('exit', (status, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(status ?? 1);
});
