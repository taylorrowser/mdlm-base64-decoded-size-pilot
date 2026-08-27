#!/usr/bin/env node

import { open } from 'node:fs/promises';

const MAX_INPUT_BYTES = 1_048_576;
const USAGE = 'Usage: base64-decoded-size <file>\n';

function fail(error, status) {
  process.stderr.write(`${JSON.stringify({ error })}\n`);
  process.exitCode = status;
}

async function readBounded(path) {
  const handle = await open(path, 'r');
  try {
    const bytes = Buffer.allocUnsafe(MAX_INPUT_BYTES + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, null);
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    return bytes.subarray(0, offset);
  } finally {
    await handle.close();
  }
}

function decodedSize(input) {
  if (input.length === 0) return 0;
  if (input.length % 4 !== 0) return null;

  let padding = 0;
  if (input.at(-1) === 0x3d) padding++;
  if (input.at(-2) === 0x3d) padding++;

  const dataLength = input.length - padding;
  for (let index = 0; index < input.length; index++) {
    const byte = input[index];
    const alphabet =
      (byte >= 0x41 && byte <= 0x5a) ||
      (byte >= 0x61 && byte <= 0x7a) ||
      (byte >= 0x30 && byte <= 0x39) ||
      byte === 0x2b || byte === 0x2f;
    if (index < dataLength ? !alphabet : byte !== 0x3d) return null;
  }

  if (padding === 1) {
    const value = sextet(input.at(-2));
    if (value === null || (value & 0b11) !== 0) return null;
  } else if (padding === 2) {
    const value = sextet(input.at(-3));
    if (value === null || (value & 0b1111) !== 0) return null;
  }

  return (input.length / 4) * 3 - padding;
}

function sextet(byte) {
  if (byte >= 0x41 && byte <= 0x5a) return byte - 0x41;
  if (byte >= 0x61 && byte <= 0x7a) return byte - 0x61 + 26;
  if (byte >= 0x30 && byte <= 0x39) return byte - 0x30 + 52;
  if (byte === 0x2b) return 62;
  if (byte === 0x2f) return 63;
  return null;
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  process.stdout.write(USAGE);
} else if (args.length !== 1 || args[0].startsWith('-')) {
  fail('usage', 2);
} else {
  try {
    const input = await readBounded(args[0]);
    if (input.length > MAX_INPUT_BYTES) {
      fail('input-too-large', 2);
    } else {
      const size = decodedSize(input);
      if (size === null) fail('invalid-base64', 2);
      else process.stdout.write(`${JSON.stringify({ decodedBytes: size })}\n`);
    }
  } catch {
    fail('io-error', 1);
  }
}
