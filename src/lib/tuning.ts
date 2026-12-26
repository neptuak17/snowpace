/**
 * Every tunable number in the scoring engine. The logic lives in scoring.ts;
 * this file is the dials. Each sub-score is 0–100 and the blend is a
 * weighted average, so a penalty of 8 "per °C" means 8 points off that
 * factor for every degree away from the target.
 *
 * Values are per-activity where the design made them so; `nordic` covers
 * classic and skate, `hill` covers downhill and snowshoe, unless a key
 * names the activity directly.
 */
import type { ActivityKey } from '@/data/places';

export type FactorKey = 't' | 's' | 'base' | 'ft' | 'w' | 'pr' | 'fall' | 'c' | 'deep' | 'wet';
/** The factors that go into the weighted blend; deep snow and rain today multiply the result instead. */
export type BlendKey = Exclude<FactorKey, 'deep' | 'wet'>;

export const TUNING = {
  // ── The ski day. "While you are out" is the daytime hours, the hours of the
  // hour strip (`hourly.hours`): snow and rain falling then are measured as an
  // hourly rate, the day's dial on their average and each hour on its own, so
  // the dial and the strip are on one scale. What had already fallen is
  // counted up to `newSnowToHour`: new snow is the 24 hours before it, the
  // recent snowfall the 72 hours before it (168 for downhill). Midday rather than first
  // thing, so snow that falls through the morning counts as snow you ski on
  // (and as snow filling a track); 8 would match a resort's morning report.
  // Anything later belongs to the next day. Nov 2026, owner's call.
  day: { newSnowToHour: 12 },

  // ── Where on a hill its snow and rain are read, downhill only: this share
  // from the summit forecast, the rest from the base. Skiers spend their day
  // high up, and an even split halved Revelstoke's snow and charged it for
  // rain in the valley, 1,700 m below the top (Dec 2026, question 65).
  // Temperature, wind and cloud stay an even mean of the two.
  hill: { summitSnowShare: 0.75 },

  // ── Score bands — the dial colour and word. From `excellentFrom`, high
  // in the Excellent band, the Why? detail lists nothing under "Holding it back".
  bands: { hi: 80, go: 70, fair: 55, poor: 40 },
  excellentFrom: 90,

  // ── Temperature: points off per °C from the user's ideal.
  tempPenaltyPerDeg: 8,

  // ── New snow, the 24 hours up to midday, against the user's target (cm).
  newSnow: {
    // Hill activities: score climbs from `floor` to 100 as snow reaches target.
    // Downhill's sets, with `base` below, what a perfect groomer day after a
    // snowless week scores: about 75, Good (question 64, owner's call, 26 Dec
    // 2026). For ten days it was 65, which made that day about 85 (question
    // 52) and squeezed every cold, calm hill into 80 to 90 whatever had fallen.
    downhillFloor: 60,
    snowshoeFloor: 45,
    // Nordic: points off per cm short of target, and per cm over it.
    // Skate needs a firm, groomed lane, so excess costs it far more than classic.
    nordicUnderPerCm: 5,
    skateOverPerCm: 8,
    classicOverPerCm: 4.5,
  },

  // ── Recent snowfall, still on the surface: the 72 hours up to midday, or for
  // downhill the 168 (question 66, Dec 2026: a big week was invisible once it
  // was three days old). Score = floor + (100 − floor)·(1 − e^(−total/halfLife)).
  // It was also a stand-in for coverage, which left the score in Dec 2026.
  // Downhill's half-life suits a week's total as the model gives it, well
  // under what hills measure. Snowshoe's floor stays 0, as packed trail is
  // fine but better with more snow (question 53).
  base: {
    downhill: { halfLifeCm: 15, floor: 40 },
    snowshoe: { halfLifeCm: 6, floor: 0 },
    classic: { halfLifeCm: 6, floor: 0 },
    skate: { halfLifeCm: 6, floor: 0 },
  } as Record<ActivityKey, { halfLifeCm: number; floor: number }>,

  // ── Freeze–thaw: crust needs a real melt and a refreeze below `refreezeBelow`,
  // within the day and the two before it. A brief peak just above 0 °C melts
  // little or nothing (a clear, calm surface stays colder than the air), so
  // melt is counted in degree-hours above 0 °C on the warmest of those days.
  // Temperature-index melt models put snowmelt at about 3–6 mm of water per °C
  // per day, roughly 0.2 mm per degree-hour; `meltDegH` of 6 is about 1 mm of
  // meltwater, enough to wet the top few cm — a high near +2 °C held for a few
  // hours. The surface model's wetting rate (below) reads it as soft and wet.
  // Chosen Oct 2026; a guess pending winter data.
  freezeThaw: {
    meltDegH: 6,
    refreezeBelow: -1,
    maxSeverityDeg: 6,
    // Points off per °C of thaw, by activity. Worst on skate skis (icy edges),
    // classic can still wax for grip.
    penaltyPerDeg: { skate: 13, classic: 9, downhill: 6, snowshoe: 4 } as Record<ActivityKey, number>,
  },

  // ── Wind: free up to `freeFraction` of the user's limit, then falls to zero
  // over a further `zeroFraction` of it: with these, nothing off up to half
  // the limit, a third off at the limit itself, and zero at twice the limit.
  wind: { freeFraction: 0.5, zeroFraction: 1.5 },

  // ── Rain: always bad, no user tolerance. Two parts in the blend: rain
  // while you are out (an hourly rate, see `day` above) and rain before the
  // ski day, over three days.
  rain: {
    // Amount (mm) below which we treat it as "no rain".
    floorMm: 0.05,
    // Points off per mm an hour. It was 12 per mm of a day's total; times 24
    // (Nov 2026), so steady all-day rain costs what it did, and an hour of
    // the strip is judged on the same scale as the day.
    nowPerMmH: 288, nowCap: 55,
    // An hour that is itself dry, on a day with rain in its daytime hours.
    laterTodayPenalty: 8,
    priorPerMm: 10, priorCap: 45,
    // Prior rain that then refroze is boilerplate ice, not slush.
    icedMultiplier: 2,
    // Age weighting for rain in the 24 hours before the ski day, the 24 before that, and the 24 before that.
    ageWeights: [1, 0.66, 0.33],
  },

  // ── Rain today holds the whole score down, as deep new snow does for
  // skate and classic. In the blend alone rain could take at most 8 points off, so a
  // day of steady rain on good snow scored Good (Nov 2026, owner's call that
  // it must not). Full score with no rain while you are out, down to `floor`
  // of the blend at an average of `fromMmH + spanMmH` mm an hour through the
  // ski day, about 10 mm in all; an hour of the strip is judged on its own
  // rate. The same for every activity. Guesses until winter data flows.
  rainCap: { fromMmH: 0.05, spanMmH: 1, floor: 0.45 },

  // ── Snow falling while you are out, mm of water an hour (precipitation
  // that is not rain; Open-Meteo counts 7 cm of snow to 10 mm of water).
  fall: {
    // Hill: welcome. The user's tolerance sets the rate that scores best,
    // from light snow up to about 2 cm an hour; more than that counts against
    // the day. These were always rates: applied to a day's total they called
    // any snowy day "more snow falling than you like".
    hillBaseMmH: 0.4, hillTolSpanMmH: 2.6,
    hillFloor: 80, hillOverPenaltyPerRel: 30,
    // Nordic: slow going in a set track. Points off per mm an hour, softened
    // by tolerance. They were 14 and 9 per mm of a day's total; times 24
    // (Nov 2026), so snow falling steadily all day costs what it did.
    skatePerMmH: 336, classicPerMmH: 216, tolDivisor: 160,
  },

  // ── Cloud: points off per % cover. Light quality, weighted lightly.
  cloudPenaltyPerPct: 0.35,

  // ── Coverage: when the modelled snow depth (m) is low, the answer card
  // carries a note to check the hill's own report. It is never part of the
  // score (Dec 2026, question 45): it was a ceiling, and in early December
  // it scored open resorts 0, because the model knows nothing of snowmaking
  // or grooming and its depth jumps when GEM changes model. Below `noneM`
  // the note says little or no snow; below `fullM`, thin. A groomed track
  // needs far less than a downhill run. No depth in the forecast means no
  // note. Guesses until winter data flows.
  coverage: {
    downhill: { noneM: 0.15, fullM: 0.6 },
    snowshoe: { noneM: 0.05, fullM: 0.3 },
    classic: { noneM: 0.05, fullM: 0.3 },
    skate: { noneM: 0.05, fullM: 0.3 },
  } as Record<ActivityKey, { noneM: number; fullM: number }>,

  // ── Deep new snow caps the nordic scores the same way: a skate lane under
  // unpacked snow is soft, slow going, and classic tracks fill in, however
  // good the rest of the day is. The blend alone let a calm, cold day after
  // 20 cm score Good for both. Full score up to `fromCm` of new snow (the 24
  // hours up to midday; or the user's own tolerance, if higher), then down to `floor` of the
  // blend `spanCm` later. Classic copes better with fresh snow than skate, so
  // its cap starts later and stops higher. Guesses until winter data flows;
  // the surface model should replace this when it is promoted.
  deepSnow: {
    skate: { fromCm: 5, spanCm: 15, floor: 0.65 },
    classic: { fromCm: 8, spanCm: 20, floor: 0.8 },
  } as Partial<Record<ActivityKey, { fromCm: number; spanCm: number; floor: number }>>,

  // ── Surface firmness (src/lib/surface.ts). SHADOW MODE: shown as a word for
  // classic and skate, never part of the score, until checked against real
  // winter days. Three quantities, each 0–1, advanced hour by hour:
  // firm (loose new snow → fully set up), wet (dry → slush), ice (none → glaze).
  surface: {
    // Below this modelled depth (m) there is no snow surface to describe: the
    // hour has no word and the state resets, so the first snowfall onto bare
    // ground starts as fresh snow. No depth in the forecast means no gate.
    minDepthM: 0.03,
    // New snow buries the surface: firmness falls by e^(−cm / scale). Ice is
    // covered more slowly — a dusting over a glaze still skis like a glaze.
    burialScaleCm: 3,
    iceBurialScaleCm: 4,
    // Dry settling toward fully set up, as a fraction of the gap per hour at
    // 0 °C; colder snow settles more slowly, by e^(t / scale).
    settlePerHourAt0: 0.03,
    settleColdScaleDeg: 8,
    // Assumed overnight grooming at a typical nordic centre: firmness moves
    // this fraction of the way to fully set up, and tilling breaks up ice.
    // Skipped when the surface is wet. Very cold snow gets packed but does not
    // sinter, so the gain shrinks with the settling cold factor, down to
    // `groomColdFloor` of its full value.
    groomHour: 4,
    groomFirmGain: 0.5,
    groomColdFloor: 0.4,
    groomIceTill: 0.6,
    // Wetting: per °C above zero per hour; sun adds up to `sunMeltPerHour` at
    // `sunFullW`, scaling in from `sunMinTempC` up to 0 °C air temperature.
    // The sun term saturates at sunFullW, so GEM's occasional impossible
    // radiation values read as full sun rather than as a heatwave.
    meltPerDegHour: 0.06,
    sunFullW: 600,
    sunMeltPerHour: 0.05,
    sunMinTempC: -4,
    rainWetPerMm: 0.15,
    // Wet snow loses firmness; water drains away slowly when it is neither
    // melting nor freezing; below `refreezeBelowC` it refreezes into ice.
    wetSoftenPerHour: 0.25,
    drainPerHour: 0.03,
    refreezeBelowC: -1,
    // Fraction of the water frozen per hour just below the threshold, growing
    // by 1 for every `refreezeColdScaleDeg` colder — slush at −8 °C is solid
    // within a few hours.
    refreezePerHour: 0.25,
    refreezeColdScaleDeg: 4,
    iceFromFreeze: 0.6,
    // Words, in priority order: slushy, icy, soft (wet), fresh/soft (loose),
    // packed, firm.
    slushyWet: 0.55,
    softWet: 0.2,
    icyIce: 0.5,
    softFirm: 0.35,
    firmFirm: 0.7,
    // "Fresh" rather than "soft" when at least this much fell in the last 24 h.
    freshCm24h: 2,
    // The morning and afternoon hours a day is summarised by.
    amHour: 10,
    pmHour: 14,
  },

  // ── Blend weights per activity. Skate leans on surface quality (freeze–thaw)
  // and wind because a skate lane is usually open and exposed; classic keeps
  // the balanced set. Downhill leans on snow, new and recent, because rain and
  // falling snow are the same for every hill on most winter days and only
  // pushed the scores together; rain today still has its ceiling (question
  // 64, Dec 2026). Each row sums to 1.
  weights: {
    skate:    { t: 0.15, s: 0.2,  base: 0.07, ft: 0.16, w: 0.18, pr: 0.13, fall: 0.07, c: 0.04 },
    downhill: { t: 0.13, s: 0.26, base: 0.22, ft: 0.05, w: 0.14, pr: 0.08, fall: 0.07, c: 0.05 },
    snowshoe: { t: 0.17, s: 0.18, base: 0.1,  ft: 0.05, w: 0.14, pr: 0.14, fall: 0.12, c: 0.1 },
    classic:  { t: 0.17, s: 0.2,  base: 0.09, ft: 0.11, w: 0.15, pr: 0.14, fall: 0.09, c: 0.05 },
  } as Record<ActivityKey, Record<BlendKey, number>>,

  // ── The hours today's strip shows, from the real hourly forecast only.
  // They are also the ski day: each day's temperature, wind, cloud and
  // falling rates are averaged over them (src/data/places.ts).
  hourly: {
    hours: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    // Best window is the best-scoring run of this many consecutive hours.
    windowHours: 3,
  },

  // ── How the Why? detail says snow falling: in words, never as a rate,
  // because nobody knows what "0.2 cm/h" means (Dec 2026, question 61). By
  // the ski day's average, in cm of snow an hour: under `lightCmH` it is
  // flurries, left out of the "Otherwise fine" line; from there light, from
  // `moderateCmH` moderate, from `heavyCmH` heavy. Over the eleven hours of
  // the ski day that is about 2 to 11 cm light, 11 to 22 cm moderate, more
  // heavy. Not part of the score. Guesses until winter data flows.
  snowWords: { lightCmH: 0.2, moderateCmH: 1, heavyCmH: 2 },

  // ── Limiters: the factors holding a score down. A factor below
  // `severeBelow` is severe: the Why? detail lists it below the Excellent band.
  limiters: {
    severeBelow: 55,
  },

  // ── Webcams (Windy, src/data/windy.ts). See docs/snowpace-webcams-feature-handoff.md.
  webcam: {
    // Nearby-search radius (km) from the area's single point: a big resort
    // spreads further than a nordic club. Radius matters more than the weights.
    radiusKm: { downhill: 10, nordic: 5 },
    // A resolved camera is reused this long before the nearby search reruns.
    resolveForHours: 24,
    // A camera whose newest capture is older than this is dropped as stale.
    staleAfterHours: 24,
    // After a request to Windy fails (no signal, say), the place's camera is
    // not asked for again for this long, and then only when the app is next
    // opened or a screen showing it is. It used to stay hidden until the app
    // was restarted.
    retryAfterMin: 5,
    // Free-tier image links expire after 10 minutes (Windy's pricing page
    // says 15); never request one older than this.
    urlTtlMin: 10,
    // Day when the forecast's sun at the current hour is at least this, which
    // also keeps dawn and dusk on the "Last daylight image" label.
    dayRadiationW: 50,
    // The image box on Today and the place screen, in points (16:9).
    box: { w: 160, h: 90 },
    // Thumbnails in the Other cameras list.
    thumb: { w: 96, h: 54 },
    // "Use images only in their original size or in a smaller size": true
    // counts physical pixels (a 400 px image shows at most 133 pt on a 3×
    // phone); false counts points, as the web pages the terms were written
    // for count CSS pixels, so the 400 px preview fills the 160 pt box.
    // Points chosen Oct 2026 so the image fills its box; set back to true if
    // Windy answers that physical pixels are meant.
    strictPixels: false,
    // Ranking: name similarity leads; then what the camera looks at (Windy's
    // categories); popularity (log-scaled within one result set) only
    // separates comparable matches; distance breaks ties. Measured Oct 2026:
    // Windy prefixes every title with its location ("Sun Peaks Mountain
    // Resort Municipality: Sun Peaks Golf Course"), so near a resort nearly
    // every camera matches the name, and without categories popularity alone
    // picked a golf course and a reservations office.
    nameWeight: 1,
    popularityWeight: 0.3,
    distanceWeight: 0.05,
    // Per category id: a camera scores its best positive plus its worst
    // negative. Windy has no ski category; mountain and sportArea are nearest.
    categoryScores: {
      mountain: 0.5, sportArea: 0.5, landscape: 0.2, meteo: 0.2, forest: 0.1,
      building: -0.2, city: -0.2, square: -0.1, traffic: -0.3, airport: -0.3, port: -0.3,
    } as Record<string, number>,
    // Never shown: a camera indoors says nothing about conditions.
    dropCategories: ['indoor'] as string[],
    // A camera is only chosen automatically if its title names the place:
    // at least this share of the place's distinctive words. Otherwise the
    // section is left out rather than showing a neighbour's camera as if it
    // were this place's (Sovereign Lake would get a Silver Star view). A
    // user's own pick is exempt. Decided Oct 2026.
    minNameScore: 0.5,
    // Words that say what kind of place it is rather than which one.
    nameStopWords: [
      'resort', 'resorts', 'mountain', 'mountains', 'mtn', 'mt', 'nordic', 'centre', 'center', 'ski', 'skiing',
      'area', 'club', 'trails', 'trail', 'the', 'and', 'of', 'at', 'webcam', 'cam', 'camera', 'live', 'hd', 'view',
      'alpine', 'recreation', 'provincial', 'regional', 'society', 'association', 'outdoor', 'municipality',
    ],
  },

  // ── A forecast older than this (minutes) is shown in gold as a nudge to refresh.
  staleForecastMin: 360,

  // ── How far Today looks for other places to suggest ("Better today",
  // "Other options nearby"), in straight-line km from the phone. Built in,
  // not a setting (owner's call, Oct 2026): its only job is to keep trip
  // destinations out of "where should I go today"; My places and Forecast
  // show every saved place, however far.
  nearby: { km: 150 },
} as const;
