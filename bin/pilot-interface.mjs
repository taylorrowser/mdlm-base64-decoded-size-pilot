#!/usr/bin/env node

import { spawn } from 'node:child_process';

const cli = new URL('./base64-decoded-size.mjs', import.meta.url);
const fixtures = new Map([
  ['TWFu', new URL('../pilot/canonical.b64', import.meta.url).pathname],
  ['AB==', new URL('../pilot/noncanonical-pad-bits.b64', import.meta.url).pathname],
  ['boundary', new URL('../pilot/boundary.b64', import.meta.url).pathname],
  ['oversized', new URL('../pilot/oversized.b64', import.meta.url).pathname],
]);
const args = process.argv.slice(2);
let forwarded = [];
if (args.length > 0) forwarded = [fixtures.get(args[0]) ?? 'unsupported-pilot-case', ...args.slice(1)];

const child = spawn(process.execPath, [cli.pathname, ...forwarded], {
  cwd: process.cwd(),
  stdio: 'inherit',
});
child.once('error', () => process.exit(1));
child.once('exit', (status, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(status ?? 1);
});
