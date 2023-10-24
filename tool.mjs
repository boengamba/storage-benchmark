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

