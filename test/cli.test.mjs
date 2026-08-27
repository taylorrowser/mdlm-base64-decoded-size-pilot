import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const execute = promisify(execFile);
const cli = new URL('../bin/base64-decoded-size.mjs', import.meta.url);

async function invoke(args) {
  try {
    const result = await execute(process.execPath, [cli.pathname, ...args], { encoding: 'buffer' });
    return { status: 0, stdout: result.stdout, stderr: result.stderr };
  } catch (error) {
    return { status: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

async function withInput(bytes, callback) {
  const directory = await mkdtemp(path.join(tmpdir(), 'base64-size-'));
  const file = path.join(directory, 'input.b64');
  try {
    await writeFile(file, bytes);
    return await callback(file);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function expectResult(result, status, stdout, stderr) {
  assert.equal(result.status, status);
  assert.deepEqual(result.stdout, Buffer.from(stdout));
  assert.deepEqual(result.stderr, Buffer.from(stderr));
}

test('reports exact sizes for canonical basic-alphabet encodings', async () => {
  const cases = [
    ['', 0], ['TWFu', 3], ['TWE=', 2], ['TQ==', 1], ['+w==', 1], ['/w==', 1],
  ];
  for (const [input, size] of cases) {
    const result = await withInput(input, file => invoke([file]));
    expectResult(result, 0, `{"decodedBytes":${size}}\n`, '');
  }
});

test('rejects alternate alphabet, malformed padding, nonzero trailing bits, and whitespace', async () => {
  const invalid = [
    'SGVsbG8_', 'T=Fu', 'TQ=', 'TQ===', 'AB==', 'AAB=', 'TQ==\n', 'TQ==\r\n', 'T Q==',
  ];
  for (const input of invalid) {
    const result = await withInput(input, file => invoke([file]));
    expectResult(result, 2, '', '{"error":"invalid-base64"}\n');
  }
});

test('help and usage have stable streams and statuses', async () => {
  expectResult(await invoke(['--help']), 0, 'Usage: base64-decoded-size <file>\n', '');
  for (const args of [[], ['a', 'b'], ['--unknown']]) {
    expectResult(await invoke(args), 2, '', '{"error":"usage"}\n');
  }
});
