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

