import assert from 'node:assert/strict';
import { shineScore, levelFor, summarizeDay, formatHour, cToF } from './shine.js';

// Cold, dry day should be near zero
assert.equal(shineScore({ tempC: 5, rh: 30, dewC: -5, uv: 1 }), 0.1);

// Hot, muggy, sunny day should hit the cap
assert.equal(shineScore({ tempC: 35, rh: 90, dewC: 26, uv: 11 }), 10);

// Mid case: 26C, 70% RH, dew 20C, UV 6
// dew 5*(10/14)=3.571, heat 3*(8/16)=1.5, hum 1*(30/45)=0.667, uv 0.6 => 6.338 -> 6.3
assert.equal(shineScore({ tempC: 26, rh: 70, dewC: 20, uv: 6 }), 6.3);

// Missing inputs return null instead of a fake number
assert.equal(shineScore({ tempC: NaN, rh: 50, dewC: 10 }), null);

assert.equal(levelFor(0).label, 'Low');
assert.equal(levelFor(3.9).label, 'Mild');
assert.equal(levelFor(4).label, 'Moderate');
assert.equal(levelFor(7.99).label, 'High');
assert.equal(levelFor(8).label, 'Very High');

assert.equal(formatHour(0), '12 AM');
assert.equal(formatHour(12), '12 PM');
assert.equal(formatHour(14), '2 PM');
assert.equal(cToF(30), 86);

// Daily summary uses the daytime peak (8 AM - 8 PM), ignoring a hotter 3 AM reading
const hourly = {
  time: ['2026-07-01T03:00', '2026-07-01T09:00', '2026-07-01T14:00', '2026-07-01T22:00'],
  temperature_2m: [40, 24, 32, 38],
  relative_humidity_2m: [90, 60, 75, 90],
  dew_point_2m: [28, 16, 23, 27],
  uv_index: [0, 3, 9, 0],
};
const day = summarizeDay(hourly);
assert.equal(day.peak.hour, 14);
assert.equal(day.score, shineScore({ tempC: 32, rh: 75, dewC: 23, uv: 9 }));

console.log('All Shine Index tests passed.');
