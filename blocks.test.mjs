import assert from 'node:assert/strict';
import { sample, size } from './tool.mjs';
assert.throws(() => size(16777217), RangeError);
const result = sample(131073);
assert.equal(result.bytes, 131073);
assert.ok(result.flushMs >= 0);
