import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const execute = promisify(execFile);
const entrypoint = new URL('../bin/pilot-interface.mjs', import.meta.url);

async function invoke(args) {
  const cwd = await mkdtemp(path.join(tmpdir(), 'base64-pilot-interface-'));
  try {
    try {
      const result = await execute(process.execPath, [entrypoint.pathname, ...args], { cwd, encoding: 'buffer' });
      return { status: 0, stdout: result.stdout, stderr: result.stderr };
    } catch (error) {
      return { status: error.code, stdout: error.stdout, stderr: error.stderr };
    }
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}

test('public interface distinguishes its four declared argument cases', async () => {
  assert.deepEqual(await invoke(['TWFu']), {
    status: 0, stdout: Buffer.from('{"decodedBytes":3}\n'), stderr: Buffer.alloc(0),
  });
  assert.deepEqual(await invoke(['AB==']), {
    status: 2, stdout: Buffer.alloc(0), stderr: Buffer.from('{"error":"invalid-base64"}\n'),
  });
  for (const args of [[], ['TWFu', 'extra']]) {
    assert.deepEqual(await invoke(args), {
      status: 2, stdout: Buffer.alloc(0), stderr: Buffer.from('{"error":"usage"}\n'),
    });
  }
});
