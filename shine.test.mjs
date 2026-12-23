import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const SI = require('./shine.js');

assert.equal(SI.BENCHMARKS.length, 30);
assert.equal(SI.shineScore({ tempC: 10, dewC: 2, rh: 30, uv: 0 }), 0);
assert.equal(SI.shineScore({ tempC: 35, dewC: 25, rh: 90, uv: 11 }), 10);
const houston = SI.findBenchmark('houston');
assert.ok(houston && houston.city === 'Houston');
const curve = SI.buildDiurnalCurve(houston);
assert.equal(curve.hours.length, 24);
assert.ok(curve.score >= 9.0 && curve.score <= 10.0);
console.log('shine-index v1.1.0 tests PASSED:', { benchmarks: SI.BENCHMARKS.length, houstonPeak: curve.score });
