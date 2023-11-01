import { pathToFileURL } from 'node:url';
import { mkdtempSync, openSync, writeSync, fsyncSync, closeSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

export function size(value) {
  const bytes = Number(value ?? 1048576);
  if (!Number.isSafeInteger(bytes) || bytes < 1 || bytes > 16777216) {
    throw new RangeError('Byte count must be between 1 and 16777216');
  }
  return bytes;
}

export function persist(file, expected) {
  const descriptor = openSync(file, 'wx');
  try {
    const start = performance.now();
    for (let offset = 0; offset < expected.length;) {
      const count = writeSync(descriptor, expected, offset, Math.min(65536, expected.length - offset));
      if (!count) throw new Error('Write made no progress');
      offset += count;
    }
    const written = performance.now();
    fsyncSync(descriptor);
    return { writeMs: written - start, flushMs: performance.now() - written };
  } finally {
    closeSync(descriptor);
  }
}

export function sample(bytes) {
  const directory = mkdtempSync(join(tmpdir(), 'disk-run-'));
  const file = join(directory, 'payload');
  try {
    const fixture = Buffer.alloc(size(bytes), 0x7a);
    const timings = persist(file, fixture);
    const readStart = performance.now();
    const actual = readFileSync(file);
    if (!actual.equals(fixture)) throw new Error('Read-back mismatch');
    return { bytes: actual.length, ...timings, verifyMs: performance.now() - readStart };
  } finally {
    rmSync(file, { force: true });
    rmSync(directory, { recursive: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(sample(process.argv[2]), null, 2));
}
