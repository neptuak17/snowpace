#!/usr/bin/env node
/**
 * Builds the website's demo data, site/demo-data.js, by running the app's
 * own scoring engine on a handful of made-up weather days.
 *
 *   node scripts/build-site-demo.mts
 *
 * Run by hand after changing the scoring, the tuning or the Help wording it
 * copies, and commit the result. Everything on the site that describes how
 * the app scores comes from here, so the site cannot contradict the app: the
 * sample days with their Why? detail, the score bands, and the factor
 * wording from the Help screen.
 * Marketing copy lives in site/index.html and is edited by hand.
 *
 * Needs Node 22.6+ (runs TypeScript directly). No dependencies.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Lets Node load the app's TypeScript; see app-loader.mts.
import { ROOT } from './app-loader.mts';
const OUT = join(ROOT, 'site', 'demo-data.js');


const { band, dayFacts, DEFAULT_PREFS, hourGrid, hourLine, score, snowpackNote, why, windowLabel } = await import('../src/lib/scoring.ts');
const { SNOW_CM_PER_MM } = await import('../src/data/open-meteo.ts');
const { ACTS, localDate, placeFromArea } = await import('../src/data/places.ts');
const { TUNING } = await import('../src/lib/tuning.ts');
const { strings } = await import('../src/strings.ts');
type HourWx = import('../src/data/open-meteo.ts').HourWx;
type Forecast = import('../src/data/open-meteo.ts').Forecast;
type FactorKey = import('../src/lib/tuning.ts').FactorKey;

// ── The sample days ─────────────────────────────────────────────────────
// Made-up weather for a made-up place, a week of history and today. Each
// returns one hour's weather: day runs from -7 (a week ago) to 0 (today),
// hr from 0 to 23. The demo shows today.

type Hour = { t: number; wind: number; cloud: number; depth: number; snow?: number; rain?: number };
const diurnal = (lo: number, hi: number, hr: number) => lo + (hi - lo) * Math.max(0, Math.sin((Math.PI * (hr - 6)) / 14));

const SAMPLES: { id: string; name: string; blurb: string; hour: (day: number, hr: number) => Hour }[] = [
  {
    id: 'powder', name: 'Powder day', blurb: '20 cm overnight and light snow until mid-morning',
    hour: (day, hr) => {
      const h: Hour = { t: diurnal(-12, -6, hr), wind: 10, cloud: 40, depth: 1.3 };
      if (day === -2 || day === -1) Object.assign(h, { snow: hr % 6 === 0 ? 0.5 : 0, cloud: 80 });
      if (day === 0 && hr < 7) Object.assign(h, { snow: 3, cloud: 100 });
      if (day === 0 && hr >= 7) Object.assign(h, { cloud: hr < 10 ? 70 : 15, wind: 8, snow: hr < 10 ? 0.4 : 0 });
      return h;
    },
  },
  {
    id: 'bluebird', name: 'Bluebird and cold', blurb: 'Clear, calm and well below freezing',
    hour: (day, hr) => {
      const h: Hour = { t: diurnal(-17, -9, hr), wind: 6, cloud: 5, depth: 1.0 };
      if (day === -5) Object.assign(h, { snow: 0.4, cloud: 90 });
      return h;
    },
  },
  {
    id: 'thaw', name: 'Spring freeze–thaw', blurb: 'Hard frost overnight, soft by afternoon',
    hour: (_day, hr) => ({ t: diurnal(-6, 7, hr), wind: 8, cloud: 10, depth: 0.8 }),
  },
  {
    id: 'storm', name: 'Afternoon storm', blurb: 'A fine morning, then wind and heavy snow',
    hour: (day, hr) => {
      const h: Hour = { t: diurnal(-10, -5, hr), wind: 12, cloud: 30, depth: 1.1 };
      if (day === -3) h.snow = 0.3;
      if (day === 0 && hr >= 12) Object.assign(h, { wind: 25 + (hr - 12) * 6, cloud: 100, snow: hr >= 13 ? 1.5 : 0 });
      return h;
    },
  },
  {
    id: 'rain', name: 'Rain on snow', blurb: 'Above freezing with steady rain',
    hour: (day, hr) => {
      const h: Hour = { t: diurnal(-3, 2, hr), wind: 15, cloud: 70, depth: 0.9 };
      if (day === 0) Object.assign(h, { t: diurnal(1, 4, hr), wind: 25, cloud: 100, rain: hr >= 9 ? 1.2 : 0 });
      return h;
    },
  },
  {
    // The snowpack is a note, never part of the score (Dec 2026): a fine day
    // the forecast model has little snow for, as at open resorts in December.
    id: 'early', name: 'Early season', blurb: 'Cold and clear, but the forecast model has little snow on the ground',
    hour: (day, hr) => {
      const h: Hour = { t: diurnal(-9, -3, hr), wind: 8, cloud: 10, depth: 0.08 };
      if (day === -2 && hr < 8) Object.assign(h, { snow: 0.4, cloud: 90 });
      return h;
    },
  },
];

// Factors measured against a setting the user chooses (Prefs: temp, wind,
// snow, precipTol). The others have no personal setting.
const PERSONAL: FactorKey[] = ['t', 'w', 's', 'fall'];

// ── Scoring ─────────────────────────────────────────────────────────────

const TZ = 'America/Vancouver';
const [Y, M, D] = localDate(TZ).split('-').map(Number);
const dateAt = (offset: number) => new Date(Date.UTC(Y, M - 1, D + offset)).toISOString().slice(0, 10);
const round1 = (x: number) => Math.round(x * 10) / 10;

function samplePlace(s: (typeof SAMPLES)[number]) {
  const hours: HourWx[] = [];
  for (let day = -7; day <= 4; day++) {
    for (let hr = 0; hr < 24; hr++) {
      const h = s.hour(Math.min(day, 0), hr);
      const snow = h.snow ?? 0, rain = h.rain ?? 0;
      hours.push({
        time: `${dateAt(day)}T${String(hr).padStart(2, '0')}:00`,
        // Precipitation is in mm of water, as Open-Meteo gives it: 7 cm of snow to 10 mm.
        t: round1(h.t), snow, rain, precip: snow / SNOW_CM_PER_MM + rain, wind: h.wind, gust: round1(h.wind * 1.5),
        cloud: h.cloud, depth: h.depth, sun: h.cloud > 80 ? 100 : 600,
      });
    }
  }
  const forecast: Forecast = { key: 'sample', level: 'mid', fetchedAt: new Date().toISOString(), elevation: 1500, timezone: TZ, hours };
  const p = placeFromArea({
    key: 'sample', name: 'Sample Hill', lat: 50, lon: -119, minElev: 1200, maxElev: 1900, downhill: true, nordic: true,
    website: null, country: 'CA', region: 'CA-BC', regionName: 'British Columbia', locality: null,
  }, null, [forecast]);
  // The whole day counts: in the app the best hours are chosen from the hours
  // still to come, which would make this file depend on when it was built.
  return { ...p, nowHour: null };
}

/**
 * The Why? detail as the app's card shows it (DayBreakdown): banners, the
 * rows holding the day back, the rest in one line, and the unscored lines
 * (the snowpack, the shadow-mode surface). Words only, as in the app: no
 * factor's 0–100 and no weights.
 */
function whyText(p: ReturnType<typeof samplePlace>, act: (typeof ACTS)[number]['key'], units: 'metric' | 'imperial') {
  const w = why(p, 0, act, DEFAULT_PREFS, units);
  if (!w) return null;
  const t = strings.why;
  return {
    caps: w.caps.map((c) => ({ title: c.title, text: c.text })),
    holdingKicker: t.holding,
    holding: w.holding.map((r) => ({ label: r.label, value: r.value, skip: band(r.v).key === 'skip' })),
    restKicker: w.holding.length || w.caps.length ? t.otherwise : t.nothing,
    rest: t.rest(w.rest),
    snowpack: w.snowpack,
    surface: w.surface,
  };
}

// The card's snowpack note. The sample place has no web site, so it says
// where to look rather than linking, as the app does for such a place.
function snowpackText(p: ReturnType<typeof samplePlace>, act: (typeof ACTS)[number]['key']): string | null {
  const note = snowpackNote(p, act);
  const a = strings.answer.snowpack;
  return note ? a[note] + a.sep + a.checkNoSite : null;
}

const samples = SAMPLES.map((s) => {
  const p = samplePlace(s);
  const acts = Object.fromEntries(ACTS.map(({ key: act }) => {
    const sc = score(p, 0, act, DEFAULT_PREFS);
    const g = sc !== null ? hourGrid(p, act, DEFAULT_PREFS) : null;
    const text = (units: 'metric' | 'imperial') => ({
      why: whyText(p, act, units),
      facts: dayFacts(p, 0, units),
      lines: g ? g.hours.map((h) => hourLine(g, h, units)) : null,
    });
    return [act, {
      score: sc, band: band(sc).key, word: band(sc).word, best: g ? windowLabel(g) : null,
      snowpack: sc !== null ? snowpackText(p, act) : null,
      bands: g ? g.cells.map((v) => band(v).key) : null, window: g?.window ?? null,
      metric: text('metric'), imperial: text('imperial'),
    }];
  }));
  const wx = (p.hours ?? []).filter((h) => { const hr = Number(h.time.slice(11, 13)); return hr >= 7 && hr <= 17; })
    .map((h) => ({ snow: h.snow, rain: h.rain, wind: h.wind }));
  return { id: s.id, name: s.name, blurb: s.blurb, wx, acts };
});

// ── Wording copied from the app ─────────────────────────────────────────

const help = strings.help;
// The factor list must match the engine's factors. Their weights are checked
// here but never published: how the score is calculated stays out of the site
// (owner's call, Oct 2026).
const weightKeys = Object.keys(TUNING.weights.classic);
if (help.factors.length !== weightKeys.length || help.factors.some((f) => !weightKeys.includes(f.id))) {
  throw new Error('Help factors and TUNING.weights disagree; check the ids in strings.help.factors.');
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const data = {
  hours: [...TUNING.hourly.hours],
  activities: ACTS.map((a) => ({ key: a.key, label: a.label })),
  samples,
  factors: help.factors.map((f) => ({ key: f.id, name: f.k, what: capital(f.v), personal: PERSONAL.includes(f.id as FactorKey) })),
  bands: help.bands.map((b) => ({ key: b.key, word: strings.bands[b.key], range: b.range, text: b.text })),
};

writeFileSync(OUT, [
  '// Generated by scripts/build-site-demo.mts from the app\'s own scoring and Help',
  '// wording. Do not edit by hand: change the app, then run',
  '//   node scripts/build-site-demo.mts',
  'window.SNOWPACE_DEMO = ' + JSON.stringify(data, null, 1) + ';',
  '',
].join('\n'));

console.log(`Wrote ${OUT}`);
for (const s of samples) {
  console.log(`  ${s.name.padEnd(20)} ${ACTS.map((a) => `${a.label} ${s.acts[a.key].score}`).join(' · ')}`);
}
