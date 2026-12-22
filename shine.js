// Shine Index core formula (MIT License)
// Turns hourly weather (temperature, humidity, dew point, UV) into a 0-10 face-shine score.
// This is a transparent heuristic for everyday planning, not a medical or dermatological measurement.
// See METHODOLOGY.md for the reasoning behind each weight.

export const WEIGHTS = Object.freeze({
  dewPoint: { max: 5, fromC: 10, toC: 24 },   // muggy air slows sweat evaporation, so shine stays on skin
  heat:     { max: 3, fromC: 18, toC: 34 },   // warmer air means more sweat and softer sebum
  humidity: { max: 1, fromPct: 40, toPct: 85 },
  uv:       { max: 1, full: 10 },
});

export const DAYTIME = Object.freeze({ startHour: 8, endHour: 20 }); // daily score = peak between 8 AM and 8 PM local

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ramp = (x, from, to) => clamp01((x - from) / (to - from));
const round1 = (x) => Math.round(x * 10) / 10;

export function shineScore({ tempC, rh, dewC, uv = 0 }) {
  if ([tempC, rh, dewC].some((v) => typeof v !== 'number' || Number.isNaN(v))) return null;
  const w = WEIGHTS;
  const parts = {
    dewPoint: w.dewPoint.max * ramp(dewC, w.dewPoint.fromC, w.dewPoint.toC),
    heat: w.heat.max * ramp(tempC, w.heat.fromC, w.heat.toC),
    humidity: w.humidity.max * ramp(rh, w.humidity.fromPct, w.humidity.toPct),
    uv: w.uv.max * clamp01((Number.isFinite(uv) ? uv : 0) / w.uv.full),
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return round1(Math.min(10, total));
}

export const LEVELS = Object.freeze([
  { min: 0, label: 'Low', note: 'Matte-friendly day. Most skin stays calm.' },
  { min: 2, label: 'Mild', note: 'A little shine may show by late afternoon.' },
  { min: 4, label: 'Moderate', note: 'Expect some T-zone shine by midday.' },
  { min: 6, label: 'High', note: 'Shine is likely within a few hours outdoors.' },
  { min: 8, label: 'Very High', note: 'Hot, muggy air. Shine shows up fast.' },
]);

export function levelFor(score) {
  if (score == null) return null;
  let found = LEVELS[0];
  for (const l of LEVELS) if (score >= l.min) found = l;
  return found;
}

export const TIPS = Object.freeze({
  Low: 'Skip the extra powder. A quick check before photos is usually enough.',
  Mild: 'Keep a couple of blotting sheets in your bag for late-day touch-ups.',
  Moderate: 'Blot your forehead and nose once around lunch. Press, hold 2 seconds, lift. No rubbing.',
  High: 'Blot before you add powder, so you do not layer powder on top of oil. Plan a midday touch-up.',
  'Very High': 'Blot often and lightly. Let sunscreen and foundation set 10 to 15 minutes before the first blot.',
});

// hourly: Open-Meteo style arrays { time[], temperature_2m[], relative_humidity_2m[], dew_point_2m[], uv_index[] }
export function summarizeDay(hourly) {
  const hours = (hourly.time || []).map((t, i) => {
    const score = shineScore({
      tempC: hourly.temperature_2m?.[i],
      rh: hourly.relative_humidity_2m?.[i],
      dewC: hourly.dew_point_2m?.[i],
      uv: hourly.uv_index?.[i] ?? 0,
    });
    const hour = Number(String(t).slice(11, 13));
    return {
      time: t,
      hour,
      score,
      tempC: hourly.temperature_2m?.[i],
      rh: hourly.relative_humidity_2m?.[i],
      dewC: hourly.dew_point_2m?.[i],
      uv: hourly.uv_index?.[i] ?? 0,
    };
  });
  const daytime = hours.filter((h) => h.score != null && h.hour >= DAYTIME.startHour && h.hour <= DAYTIME.endHour);
  const pool = daytime.length ? daytime : hours.filter((h) => h.score != null);
  if (!pool.length) return { score: null, level: null, peak: null, hours };
  const peak = pool.reduce((best, h) => (h.score > best.score ? h : best), pool[0]);
  return { score: peak.score, level: levelFor(peak.score), peak, hours };
}

export function formatHour(hour) {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h < 12 ? 'AM' : 'PM';
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve} ${suffix}`;
}

export const cToF = (c) => (c == null ? null : Math.round(c * 9 / 5 + 32));
