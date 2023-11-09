import assert from 'node:assert/strict';
import { size, persist, sample } from './tool.mjs';

assert.throws(() => size(0), RangeError);
assert.equal(sample(128).bytes, 128);
