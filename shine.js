/**
 * PleasingCare Shine Index — 100% Offline, Browser-Only Face-Shine Climate Estimator (v1.1.0)
 * MIT License · Created by PleasingCare (https://pleasingcare.com/shine-index/)
 *
 * Zero network requests, zero GPS / geolocation API calls, and zero external weather service dependencies.
 * Combines 30 public-domain US city seasonal climate benchmarks with custom local weather inputs
 * (temperature, dew point, relative humidity, and UV index) entirely inside the browser.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PleasingCareShineIndex = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WEIGHTS = {
    dewPoint: { max: 5, fromC: 10, toC: 24 },
    heat:     { max: 3, fromC: 18, toC: 34 },
    humidity: { max: 1, fromPct: 40, toPct: 85 },
    uv:       { max: 1, full: 10 }
  };

  var LEVELS = [
    { min: 0, label: 'Low', note: 'Matte-friendly conditions. Most skin stays calm.' },
    { min: 2, label: 'Mild', note: 'Light T-zone shine may appear by late afternoon.' },
    { min: 4, label: 'Moderate', note: 'Expect noticeable T-zone shine around midday.' },
    { min: 6, label: 'High', note: 'Surface shine builds within 2 to 3 hours outdoors.' },
    { min: 8, label: 'Very High', note: 'Warm, muggy air slows evaporation—shine appears fast.' }
  ];

  var TIPS = {
    'Low': 'Skip extra setting powder. One quick blot check before close-up photos is usually plenty (~1 oversized sheet/day).',
    'Mild': 'Slip a slim 8 mm blotting wallet into your bag for a late-afternoon T-zone reset (~1–2 oversized sheets/day).',
    'Moderate': 'Blot forehead and nose once around lunch: press flat, hold 2 seconds, and lift straight up without rubbing (~2–3 sheets/day).',
    'High': 'Blot surface oil first before adding any powder so powder never cakes over damp shine (~3–4 oversized sheets/day).',
    'Very High': 'Let sunscreen or foundation set 10–15 minutes first, then press-and-lift gently at midday and before evening photos (~4+ sheets/day).'
  };

  var BENCHMARKS = [{"slug": "miami-fl-summer", "city": "Miami", "state": "FL", "season": "Summer", "label": "Miami, FL (Summer Benchmark)", "tempHighC": 32.5, "dewPointC": 24.2, "rhPct": 76, "uvPeak": 10.2, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "miami-fl-winter", "city": "Miami", "state": "FL", "season": "Winter", "label": "Miami, FL (Winter Benchmark)", "tempHighC": 25.0, "dewPointC": 17.5, "rhPct": 68, "uvPeak": 6.2, "sheetsPerDay": 3, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "houston-tx-summer", "city": "Houston", "state": "TX", "season": "Summer", "label": "Houston, TX (Summer Benchmark)", "tempHighC": 34.5, "dewPointC": 23.5, "rhPct": 72, "uvPeak": 9.8, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "new-orleans-la-summer", "city": "New Orleans", "state": "LA", "season": "Summer", "label": "New Orleans, LA (Summer Benchmark)", "tempHighC": 33.2, "dewPointC": 24.0, "rhPct": 77, "uvPeak": 9.6, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "orlando-fl-summer", "city": "Orlando", "state": "FL", "season": "Summer", "label": "Orlando, FL (Summer Benchmark)", "tempHighC": 33.4, "dewPointC": 23.1, "rhPct": 74, "uvPeak": 10.0, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "charleston-sc-summer", "city": "Charleston", "state": "SC", "season": "Summer", "label": "Charleston, SC (Summer Benchmark)", "tempHighC": 31.8, "dewPointC": 22.8, "rhPct": 75, "uvPeak": 9.2, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "charleston-sc-spring", "city": "Charleston", "state": "SC", "season": "Spring", "label": "Charleston, SC (Spring Benchmark)", "tempHighC": 24.5, "dewPointC": 16.2, "rhPct": 67, "uvPeak": 7.5, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "atlanta-ga-summer", "city": "Atlanta", "state": "GA", "season": "Summer", "label": "Atlanta, GA (Summer Benchmark)", "tempHighC": 31.6, "dewPointC": 20.4, "rhPct": 69, "uvPeak": 9.1, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "austin-tx-summer", "city": "Austin", "state": "TX", "season": "Summer", "label": "Austin, TX (Summer Benchmark)", "tempHighC": 36.2, "dewPointC": 20.8, "rhPct": 60, "uvPeak": 9.9, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "dallas-tx-summer", "city": "Dallas", "state": "TX", "season": "Summer", "label": "Dallas, TX (Summer Benchmark)", "tempHighC": 35.8, "dewPointC": 20.1, "rhPct": 58, "uvPeak": 9.7, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "savannah-ga-summer", "city": "Savannah", "state": "GA", "season": "Summer", "label": "Savannah, GA (Summer Benchmark)", "tempHighC": 32.6, "dewPointC": 22.9, "rhPct": 74, "uvPeak": 9.4, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "nashville-tn-summer", "city": "Nashville", "state": "TN", "season": "Summer", "label": "Nashville, TN (Summer Benchmark)", "tempHighC": 31.9, "dewPointC": 20.2, "rhPct": 68, "uvPeak": 8.9, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "washington-dc-summer", "city": "Washington", "state": "DC", "season": "Summer", "label": "Washington, DC (Summer Benchmark)", "tempHighC": 31.2, "dewPointC": 19.8, "rhPct": 66, "uvPeak": 8.6, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "new-york-ny-summer", "city": "New York", "state": "NY", "season": "Summer", "label": "New York, NY (Summer Benchmark)", "tempHighC": 29.5, "dewPointC": 18.6, "rhPct": 65, "uvPeak": 8.3, "sheetsPerDay": 3, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "new-york-ny-winter", "city": "New York", "state": "NY", "season": "Winter", "label": "New York, NY (Winter Benchmark)", "tempHighC": 4.2, "dewPointC": -3.5, "rhPct": 58, "uvPeak": 2.1, "sheetsPerDay": 1, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "chicago-il-summer", "city": "Chicago", "state": "IL", "season": "Summer", "label": "Chicago, IL (Summer Benchmark)", "tempHighC": 28.4, "dewPointC": 17.8, "rhPct": 65, "uvPeak": 8.0, "sheetsPerDay": 3, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "philadelphia-pa-summer", "city": "Philadelphia", "state": "PA", "season": "Summer", "label": "Philadelphia, PA (Summer Benchmark)", "tempHighC": 30.4, "dewPointC": 18.9, "rhPct": 65, "uvPeak": 8.4, "sheetsPerDay": 3, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "boston-ma-summer", "city": "Boston", "state": "MA", "season": "Summer", "label": "Boston, MA (Summer Benchmark)", "tempHighC": 27.8, "dewPointC": 17.1, "rhPct": 66, "uvPeak": 7.8, "sheetsPerDay": 3, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "honolulu-hi-summer", "city": "Honolulu", "state": "HI", "season": "Summer", "label": "Honolulu, HI (Summer Benchmark)", "tempHighC": 31.0, "dewPointC": 20.6, "rhPct": 66, "uvPeak": 10.8, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "tampa-fl-summer", "city": "Tampa", "state": "FL", "season": "Summer", "label": "Tampa, FL (Summer Benchmark)", "tempHighC": 32.8, "dewPointC": 23.6, "rhPct": 74, "uvPeak": 10.1, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "phoenix-az-summer", "city": "Phoenix", "state": "AZ", "season": "Summer", "label": "Phoenix, AZ (Summer Benchmark)", "tempHighC": 41.2, "dewPointC": 11.5, "rhPct": 24, "uvPeak": 10.6, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "las-vegas-nv-summer", "city": "Las Vegas", "state": "NV", "season": "Summer", "label": "Las Vegas, NV (Summer Benchmark)", "tempHighC": 39.8, "dewPointC": 7.2, "rhPct": 18, "uvPeak": 10.3, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "los-angeles-ca-summer", "city": "Los Angeles", "state": "CA", "season": "Summer", "label": "Los Angeles, CA (Summer Benchmark)", "tempHighC": 26.5, "dewPointC": 15.2, "rhPct": 62, "uvPeak": 9.2, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "san-diego-ca-summer", "city": "San Diego", "state": "CA", "season": "Summer", "label": "San Diego, CA (Summer Benchmark)", "tempHighC": 24.2, "dewPointC": 16.0, "rhPct": 70, "uvPeak": 9.0, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "san-francisco-ca-summer", "city": "San Francisco", "state": "CA", "season": "Summer", "label": "San Francisco, CA (Summer Benchmark)", "tempHighC": 20.1, "dewPointC": 11.8, "rhPct": 72, "uvPeak": 7.9, "sheetsPerDay": 1, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "seattle-wa-summer", "city": "Seattle", "state": "WA", "season": "Summer", "label": "Seattle, WA (Summer Benchmark)", "tempHighC": 24.5, "dewPointC": 11.6, "rhPct": 56, "uvPeak": 7.2, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "denver-co-summer", "city": "Denver", "state": "CO", "season": "Summer", "label": "Denver, CO (Summer Benchmark)", "tempHighC": 31.0, "dewPointC": 7.8, "rhPct": 32, "uvPeak": 9.8, "sheetsPerDay": 2, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "minneapolis-mn-summer", "city": "Minneapolis", "state": "MN", "season": "Summer", "label": "Minneapolis, MN (Summer Benchmark)", "tempHighC": 28.2, "dewPointC": 16.9, "rhPct": 63, "uvPeak": 7.9, "sheetsPerDay": 3, "walletPick": "Green Tea or Rose 125x75mm"}, {"slug": "charlotte-nc-summer", "city": "Charlotte", "state": "NC", "season": "Summer", "label": "Charlotte, NC (Summer Benchmark)", "tempHighC": 31.5, "dewPointC": 19.9, "rhPct": 68, "uvPeak": 9.0, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}, {"slug": "san-antonio-tx-summer", "city": "San Antonio", "state": "TX", "season": "Summer", "label": "San Antonio, TX (Summer Benchmark)", "tempHighC": 35.6, "dewPointC": 21.5, "rhPct": 63, "uvPeak": 9.9, "sheetsPerDay": 4, "walletPick": "Bamboo Charcoal 125x75mm (Unscented)"}];

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function clamp01(x) { return clamp(x, 0, 1); }
  function ramp(x, a, b) { return clamp01((x - a) / (b - a)); }
  function cToF(c) { return c == null ? null : Math.round(c * 9 / 5 + 32); }
  function fToC(f) { return f == null ? null : Math.round(((f - 32) * 5 / 9) * 10) / 10; }

  function formatHour(hour) {
    var h = ((hour % 24) + 24) % 24;
    var suf = h < 12 ? 'AM' : 'PM';
    var tw = h % 12 === 0 ? 12 : h % 12;
    return tw + ' ' + suf;
  }

  function shineScore(o) {
    if (!o || [o.tempC, o.rh, o.dewC].some(function (v) { return typeof v !== 'number' || isNaN(v); })) return null;
    var tot = WEIGHTS.dewPoint.max * ramp(o.dewC, WEIGHTS.dewPoint.fromC, WEIGHTS.dewPoint.toC)
            + WEIGHTS.heat.max * ramp(o.tempC, WEIGHTS.heat.fromC, WEIGHTS.heat.toC)
            + WEIGHTS.humidity.max * ramp(o.rh, WEIGHTS.humidity.fromPct, WEIGHTS.humidity.toPct)
            + WEIGHTS.uv.max * clamp01((isFinite(o.uv) ? o.uv : 0) / WEIGHTS.uv.full);
    return Math.round(Math.min(10, tot) * 10) / 10;
  }

  function levelFor(s) {
    if (s == null) return null;
    var f = LEVELS[0];
    for (var i = 0; i < LEVELS.length; i++) if (s >= LEVELS[i].min) f = LEVELS[i];
    return f;
  }

  /**
   * Synthesize a smooth 24-hour diurnal weather & Shine Index curve offline from afternoon peak conditions.
   * Peak heat occurs around 15:00 (3 PM) and peak UV at 13:00 (1 PM), producing realistic afternoon peak shine at 2 PM - 3 PM.
   */
  function buildDiurnalCurve(peakOpts) {
    var tHigh = Number(peakOpts.tempHighC);
    var dewPeak = Number(peakOpts.dewPointC);
    var rhAfternoon = clamp(Number(peakOpts.rhPct), 8, 100);
    var uvMax = Math.max(0, Number(peakOpts.uvPeak || 0));
    var swingC = rhAfternoon < 35 ? 11.5 : (rhAfternoon < 55 ? 8.5 : 6.2);
    var hours = [];
    for (var hr = 0; hr < 24; hr++) {
      // Diurnal temperature wave: minimum at 05:00, maximum at 15:00
      var phase = Math.cos(((hr - 15) / 24) * 2 * Math.PI);
      var norm01 = (phase + 1) / 2; // 0 at 3am-5am trough, 1 at 3pm peak
      var tempC = Math.round((tHigh - swingC * (1 - norm01)) * 10) / 10;
      var dewC = Math.round(Math.min(tempC, dewPeak - 1.2 * (1 - norm01)) * 10) / 10;
      var rh = Math.round(clamp(rhAfternoon + (1 - norm01) * 16, 10, 98));
      var uv = 0;
      if (hr >= 7 && hr <= 19) {
        uv = Math.round(uvMax * Math.max(0, Math.sin(((hr - 7) / 12) * Math.PI)) * 10) / 10;
      }
      // Ensure 14:00 (2 PM) reflects exact benchmark peak conditions cleanly
      if (hr === 14) {
        tempC = tHigh;
        dewC = Math.min(tempC, dewPeak);
        rh = rhAfternoon;
        uv = uvMax;
      }
      var sc = shineScore({ tempC: tempC, dewC: dewC, rh: rh, uv: uv });
      hours.push({ hour: hr, score: sc, tempC: tempC, dewC: dewC, rh: rh, uv: uv });
    }
    var dayPool = hours.filter(function (h) { return h.score != null && h.hour >= 8 && h.hour <= 20; });
    var peak = dayPool.reduce(function (b, h) { return h.score > b.score ? h : b; }, dayPool[0]);
    return {
      score: peak.score,
      level: levelFor(peak.score),
      peak: peak,
      hours: hours
    };
  }

  function findBenchmark(query) {
    if (!query) return BENCHMARKS[2]; // Houston, TX (Summer) default
    var q = String(query).trim().toLowerCase();
    var exact = BENCHMARKS.find(function (b) { return b.slug === q || b.label.toLowerCase() === q; });
    if (exact) return exact;
    var byCity = BENCHMARKS.find(function (b) {
      return (b.city + ', ' + b.state).toLowerCase().indexOf(q) !== -1 || b.label.toLowerCase().indexOf(q) !== -1;
    });
    return byCity || null;
  }

  return {
    WEIGHTS: WEIGHTS,
    LEVELS: LEVELS,
    TIPS: TIPS,
    BENCHMARKS: BENCHMARKS,
    cToF: cToF,
    fToC: fToC,
    formatHour: formatHour,
    shineScore: shineScore,
    levelFor: levelFor,
    buildDiurnalCurve: buildDiurnalCurve,
    findBenchmark: findBenchmark
  };
});
