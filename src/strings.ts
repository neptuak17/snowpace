/**
 * Every piece of user-facing copy in the app, in one place.
 *
 * Grouped by screen, then by the shared engine text at the bottom. Anything
 * with a value plugged in is a function. Data names (places, regions,
 * activities) live in data/places.ts; unit symbols live in lib/format.ts.
 */

const activities = {
  classic: 'Classic',
  skate: 'Skate',
  snowshoe: 'Snowshoe',
  downhill: 'Downhill',
} as const;

const activityNotes = {
  classic: 'Groomed trackset',
  skate: 'Groomed skate lane',
  snowshoe: 'Groomed and natural trails',
  downhill: 'Lift-served skiing and snowboarding',
} as const;

export const strings = {
  appName: 'Snowpace',

  activities,
  activityNotes,

  tabs: {
    today: 'Today',
    forecast: 'Forecast',
    places: 'My places',
    you: 'You',
  },

  common: {
    back: 'Back',
    cancel: 'Cancel',
    backTo: (label: string) => `‹ ${label}`,
    help: 'Help',
    home: 'Home',
    chevron: '›',
    dash: '—',
    siteLink: (name: string) => `${name} web site ↗`,
    forecastAge: (age: string) => `Forecast ${age}`,
    placeMeta: (parts: (string | null)[]) => parts.filter(Boolean).join(' · '),
    placeMetaAway: (parts: (string | null)[], distance: string) => [...parts.filter(Boolean), `${distance} away`].join(' · '),
    elevation: (lo: string, hi: string) => `${lo}–${hi}`,
    unlisted: 'No longer listed',
    remove: 'Remove',
    chipWithScore: (label: string, score: string) => `${label} ${score}`,
    toggleBreakdown: 'Toggle breakdown',
  },

  today: {
    noActivityKicker: (activity: string) => `No ${activity} here`,
    noActivityBody: (verdict: string) =>
      `${verdict} Try one of the places below or switch activity to one offered there.`,
    whereCanIGo: 'Where can I go?',
    bestLabel: (range: string) => `Best ${range}`,
    // Replaces "Other options nearby" when the home hill is Poor or worse and somewhere nearby beats it.
    betterToday: 'Better today',
    otherNearby: 'Other options nearby',
    seeAll: 'See all',
    noAlternatives: (activity: string, distance: string) =>
      `None of your other places offer ${activity} within ${distance}.`,
    noForecastKicker: 'No forecast yet',
    noForecastBody: 'The forecast for this place will be fetched when you next open the app.',
    noHomeKicker: 'No home hill set yet',
    noHomeBody: 'Add the places you go to and pick one as your home hill.',
    addPlaces: 'Add your places',
  },

  forecast: {
    title: 'Next five days',
    subtitle: (activity: string) => `Your ${activity} places. Tap a square for the detail.`,
    // "Excellent 80+" … "Skip it under 40": the band's word and its range.
    legend: (word: string, range: string) => `${word} ${range}`,
    under: (n: number) => `under ${n}`,
    selKicker: (day: string, date: string, activity: string) => `${day} · ${date} · ${activity}`,
    bestOfFive: 'The best of the five days here.',
    looksBetter: (day: string, best: number, today: number) =>
      `${day} looks better — ${best} against today’s ${today}.`,
    betterBet: (day: string, best: number) => `${day} is the better bet at ${best}.`,
    withinFew: 'Close to the best day here.',
    noGoodDay: 'None of the next five days look good here.',
    forecastLabel: 'Forecast',
    noDay: 'No forecast for this day.',
    emptyKicker: (activity: string) => `Nothing here for ${activity}`,
    emptyBody: (activity: string) => `None of your places offer ${activity}. Pick another activity, or add a place that does.`,
    addPlace: 'Add a place',
  },

  places: {
    title: 'My places',
    add: '+ Add',
    note: (activity: string) => `Best for ${activity} now.`,
    rank: (n: number, name: string) => `${n}. ${name}`,
    notAvailable: (activity: string) => `${activity.charAt(0).toUpperCase() + activity.slice(1)} not available at these locations`,
    emptyKicker: 'No places yet',
    emptyBody: 'Add the centres and hills you go to. Everything you save shows up here, however far away it is.',
    unlistedNote: 'This place has dropped out of the OpenSkiData ski-area listing. You can keep it or remove it.',
    // For a place saved, and delisted, before its name was kept with it.
    unlistedName: 'A saved place',
    addPlace: 'Add a place',
  },

  you: {
    title: 'Your activities and preferences',
    activitiesKicker: 'Your activities',
    activitiesNote: 'Only the activities you enable appear across the app',
    perActivity: 'Set your preferences per activity',
    prefsKicker: (activity: string) => `Your preferences for ${activity}`,
    idealTemp: 'Ideal temperature',
    idealTempHint: 'Scores fall off either side of this.',
    windLimit: 'Wind speed limit',
    windLimitHint: 'Above this the score drops away fast.',
    webcamsKicker: 'Webcams',
    webcamsLabel: 'Show webcams',
    webcamsHint: 'A recent picture from windy.com for the place you are looking at. While this is on, the location of that place is sent to windy.com to find its cameras.',
    display: 'Display',
    units: 'Units',
    metric: '°C · cm',
    imperial: '°F · in',
    appearance: 'Appearance',
    // Follows the phone's own light or dark setting; the default.
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    reset: 'Reset all activity preferences',
    resetTitle: 'Reset all activity preferences?',
    resetBody: 'This puts the temperature, wind, snow and precipitation settings back to their defaults for every activity, not just this one. Your places are not affected.',
    resetConfirm: 'Reset',
    percent: (n: number) => `${n}%`,
  },

  search: {
    backLabel: 'My places',
    title: 'Add a place',
    intro: 'Add the places you visit, and pick which one is your home hill. That is the one Today opens on.',
    placeholder: 'Search by name or town',
    yours: 'Your places',
    nearby: 'Nearest to you',
    typeToSearch: 'Type a name or a town to search all of North America.',
    meta: (parts: (string | null)[], count: number) => [...parts.filter(Boolean), `${count} of your activities`].join(' · '),
    setHome: 'Set home',
    saved: 'Saved',
    add: 'Add',
    noResults: 'Nothing by that name. Try the town, or a shorter word.',
    searching: 'Searching…',
  },

  loading: {
    heading: 'Updating your conditions',
    steps: {
      listing: 'Ski area listing',
      location: 'Your location',
      forecast: 'Mountain forecasts',
    },
    working: 'Scoring your places',
    ready: 'Ready',
    disclaimer: "Snowpace only scores the weather. Before you go, check the location's web site for hours, grooming and lift status, and the avalanche forecast for the area.",
  },

  // The Help screen is a short quick start; the full guide is on the website
  // (guide/, built into site/guide/). `bands` and `factors` are not shown in
  // the app any more: the website's home page and the guide copy them from
  // here, so they stay the one wording.
  help: {
    title: 'Help',
    warning: "Snowpace only scores the weather. Before you go, check the location's web site for hours, grooming and lift status, and the avalanche forecast for the area.",
    bands: [
      { key: 'hi', range: '80+', text: 'Conditions should be ideal.' },
      { key: 'go', range: '70–79', text: 'A good day out, with one small catch.' },
      { key: 'fair', range: '55–69', text: 'Fine if you are keen, but manage your expectations.' },
      { key: 'poor', range: 'Under 55', text: 'Save your legs or look for another day or location.' },
    ] as const,
    // `id` is the engine's factor key; the website's factor list matches weights to rows by it.
    factors: [
      { id: 's', k: 'New snow, 24 hours', v: 'what has fallen in the 24 hours up to midday' },
      { id: 'base', k: 'Recent snowfall', v: 'how fresh the surface is: the last week for downhill, three days for the rest' },
      { id: 'ft', k: 'Freeze–thaw', v: 'whether it melted and refroze into crust, or melted and stayed above freezing as slush' },
      { id: 't', k: 'Temperature', v: 'measured against the temperature you said you prefer' },
      { id: 'w', k: 'Wind', v: 'exposure and windchill up high' },
      { id: 'pr', k: 'Rain', v: 'recent or forecast rain is always bad, for every activity' },
      { id: 'fall', k: 'Snow falling', v: 'welcome for downhill or snowshoeing, slow going on skinny skis' },
      { id: 'c', k: 'Cloud cover', v: 'flat light versus a bluebird day' },
    ],
    quickKicker: 'Quick start',
    steps: [
      { t: 'Turn on your activities', d: 'On the You tab, switch on the ones you do.' },
      { t: 'Say what a good day feels like', d: 'Also on You: your ideal temperature, your wind limit, how much new snow you want, and how you feel about snow falling while you are out.' },
      { t: 'Add your places', d: 'My places → + Add. Save the places you go to and set one as your home hill; Today opens on it.' },
      { t: 'Read the answer', d: 'A score out of 100 and the best hours. Why? shows what is holding the score back, and Not right? under it tells me when it is wrong.' },
      { t: 'Look ahead', d: 'Forecast lays out every saved place against the next five days. Tap a square for that day.' },
    ],
    creditsLink: 'Credits and data sources',
    feedbackKicker: 'Something to tell me?',
    feedbackBody: 'A score that looked wrong, something broken, or an idea for the app. Feedback goes straight to the developer. For a score, open its Why? and tap Not right?: it is quicker and brings the day along.',
    feedbackButton: 'Send feedback',
  },

  // Links from the app into the guide on the website. The pages are
  // GUIDE_PAGES in src/data/project.ts, which the guide build checks.
  guide: {
    kicker: 'The full guide',
    body: 'Every screen, how scores are worked out, where the data comes from, your privacy, and answers when something looks wrong.',
    home: 'Snowpace guide ↗',
    troubleshooting: 'Troubleshooting ↗',
    scores: 'How scores work ↗',
    privacy: 'Privacy and your data ↗',
    beforeKicker: 'Before you write',
    beforeBody: 'Most questions are already answered in the guide, including why a score can look off. The troubleshooter finds the right page in a tap or two.',
  },

  credits: {
    title: 'Credits',
    intro: 'Snowpace gathers data from various reliable public sources.',
    sourcesKicker: 'Where the data comes from',
    sources: [
      {
        name: 'Open-Meteo',
        what: 'The mountain forecasts behind every score (temperature, snow, wind, cloud and modelled snow depth, hour by hour).',
        licence: 'Weather data by Open-Meteo.com, CC BY 4.0',
        links: [{ label: 'Open-Meteo', url: 'https://open-meteo.com' }],
      },
      {
        name: 'OpenSkiData',
        what: 'The list of ski areas (names, locations, elevations and what each one offers). Built from OpenStreetMap contributors and, for the areas they have not mapped, Skimap.org.',
        licence: '© OpenStreetMap contributors and Skimap.org, Open Database License (ODbL) 1.0',
        links: [
          { label: 'OpenSkiData', url: 'https://openskimap.org' },
          { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
          { label: 'Skimap.org', url: 'https://skimap.org' },
        ],
      },
      {
        name: 'Windy.com',
        what: 'The webcam pictures on Today and the place screen, while webcams are switched on. They are there to look at and never change a score.',
        licence: 'Webcams provided by windy.com. Each picture links to its camera page on windy.com.',
        links: [
          { label: 'Windy.com', url: 'https://www.windy.com/' },
          { label: 'Add new webcam', url: 'https://www.windy.com/webcams/add' },
        ],
      },
    ] as const,
    appKicker: 'The app',
    projectLink: 'Snowpace on GitHub',
    privacyLink: 'Privacy policy',
    version: (v: string) => `Version ${v}`,
    openLink: (name: string) => `${name} ↗`,
  },

  feedback: {
    title: 'Send feedback',
    kindKicker: 'What is it about?',
    kinds: { bug: "Something's wrong", score: 'A score looks off', idea: 'An idea', other: 'Something else' },
    placeKicker: 'Which place?',
    placeHint: 'So the forecast behind the score can come along.',
    noPlaces: 'No saved places yet — describe the place in the email instead.',
    diagnosticsLabel: 'Include diagnostics',
    diagnosticsHint: 'App and iOS versions, your activities and settings (including whether webcams are on), when data was last fetched, how long the app took to start, and — if you picked a place — its forecast and score. Never your location or your other places.',
    howItSends: 'Tapping Send opens Mail with a draft addressed to me. Write what happened, then send it from your own account.',
    send: 'Send',
    unavailableKicker: 'Mail is not set up on this phone',
    unavailable: (email: string) => `Email me directly at ${email} instead.`,
    thanks: 'Thanks — it is on its way.',
    saved: 'Saved as a draft in Mail.',
    // The email itself.
    subject: (kind: string, place: string | null) => `Snowpace feedback: ${kind}${place ? ` — ${place}` : ''}`,
    bodyPrompt: (kind: 'bug' | 'score' | 'idea' | 'other') =>
      kind === 'idea' || kind === 'other' ? '(What is on your mind?)' : '(What happened? What did you expect, and what did you see?)',
    divider: '—————— Diagnostics (delete this block if you would rather not send it) ——————',
  },

  // "Not right? ›" on the answer card, the sheet it opens, and the email it drafts.
  verdictFeedback: {
    link: 'Not right? ›',
    linkLabel: 'Not right? Send feedback on this score',
    title: 'Not right?',
    issuesKicker: 'What’s off?',
    issuesHint: 'Tap any that apply.',
    issues: {
      high: 'Score too high',
      low: 'Score too low',
      reason: 'The reasons don’t fit',
      snow: 'There’s snow here',
      hours: 'Best hours are off',
      weather: 'The weather was different',
      other: 'Something else',
    },
    diagnosticsHint: 'This day’s forecast and what is behind its score, the app and iOS versions, and your activities and settings. Never your location or your other places.',
    howItSends: 'Send feedback opens Mail with a draft addressed to me. Say what you saw at the hill, then send it from your own account.',
    send: 'Send feedback',
    // The email itself.
    subject: (place: string, activity: string, day: string) => `Snowpace feedback: Not right — ${place}, ${activity}, ${day}`,
    bodyPrompt: '(What did you see at the hill?)',
    issuesLine: (issues: string[]) => `What’s off: ${issues.join(' · ')}`,
    dayLine: (place: string, activity: string, day: string, date: string) => `${place} · ${activity} · ${day} (${date})`,
    scoreLine: (score: number, word: string) => `Score shown: ${score} ${word}`,
    // What Why? lists for the day: "Rain today: 10.8 mm · Warmer than you like (−2°C)".
    holdingLine: (parts: string[]) => `Holding it back: ${parts.length ? parts.join(' · ') : 'nothing'}`,
    holdingRow: (label: string, value: string) => `${label} (${value})`,
    shownLine: (parts: string[]) => `Shown with it: ${parts.join(' · ')}`,
    behindLine: (rows: string[]) => `Behind the score: ${rows.join(' · ')}`,
  },

  // ── Formatting phrases (lib/format.ts) ──────────────────────────────────
  format: {
    forecastMinAgo: (min: number) => `from ${min} min ago`,
    forecastHoursAgo: (h: number) => `from ${h} h ago`,
    forecastDaysAgo: (d: number) => `from ${d} ${d === 1 ? 'day' : 'days'} ago`,
    noForecast: 'not yet fetched',
    today: 'Today',
    weekday: (d: Date) => d.toLocaleDateString('en-CA', { weekday: 'short' }),
    monthDay: (d: Date) => d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }),
    noon: 'noon',
    am: (h: number) => `${h} AM`,
    pm: (h: number) => `${h} PM`,
    mmLater: 'Later',
    mmNone: 'None',
    mm: (v: number | string) => `${v} mm`,
    mm3d: (v: string) => `${v} mm, 3 d`,
  },

  // ── Scoring engine copy (lib/scoring.ts) ────────────────────────────────
  bands: {
    hi: 'Excellent',
    go: 'Good',
    fair: 'Fair',
    poor: 'Poor',
    skip: 'Skip it',
    none: '—',
  },

  // The modelled snowpack, in words. The depth itself is never shown, and it
  // is never scored (Dec 2026): "Little or none" rather than a flat "Bare",
  // since the model cannot see snowmaking.
  coverage: { bare: 'Little or none', thin: 'Thin', enough: 'Enough' },

  // Surface firmness, from the weather (shadow mode: shown, not yet scored).
  surface: {
    words: { fresh: 'Fresh', soft: 'Soft', packed: 'Packed', firm: 'Firm', icy: 'Icy', slushy: 'Slushy' },
    // Morning and afternoon, when the day changes.
    change: (am: string, pm: string) => `${am} → ${pm}`,
  },

  // The answer card: the day's score, its best hours, and the day in three numbers.
  answer: {
    facts: (parts: string[]) => parts.join(' · '),
    wind: (w: string) => `wind ${w}`,
    newSnow: (s: string) => `${s} new`,
  },

  // The webcam row on Today and the place screen, and the Other cameras list.
  webcam: {
    title: 'Webcam',
    updated: (age: string) => `Updated ${age}`,
    lastDaylight: 'Last daylight image',
    justNow: 'just now',
    minAgo: (min: number) => `${min} min ago`,
    hoursAgo: (h: number) => `${h} h ago`,
    refresh: 'Refresh',
    others: 'Other cameras ›',
    openLabel: (title: string) => `${title}. Opens the camera on windy.com.`,
    // Windy's required courtesy line, in the wording its terms give.
    creditLead: 'Webcams provided by ',
    creditSite: 'windy.com',
    creditSiteUrl: 'https://www.windy.com/',
    creditSep: ' — ',
    creditAdd: 'add new webcam',
    creditAddUrl: 'https://www.windy.com/webcams/add',
    listTitle: 'Other cameras',
    listIntro: (name: string) => `Choose the camera Snowpace shows for ${name}. Tap a picture to see it on windy.com.`,
    bestMatch: 'Best match',
    bestMatchNote: 'Snowpace picks the camera whose name best fits the place.',
    away: (distance: string) => `${distance} away`,
    showing: 'Showing',
    loading: (name: string) => `Looking for cameras near ${name}…`,
    none: (distance: string) => `No webcams on windy.com within ${distance}.`,
    failed: 'Could not reach windy.com. Try again later.',
  },

  // The detail behind a day's score, opened inside the answer card: what is
  // holding it back, in words, and the rest in one line. No numbers, no bars.
  // Snow falling is said in words ("light snow falling"), rain in mm.
  why: {
    show: 'Why? ›',
    hide: 'Hide the detail ›',
    // What VoiceOver and Voice Control call the link, without the "›".
    showLabel: 'Why?',
    hideLabel: 'Hide the detail',
    holding: 'Holding it back',
    // Heads the rest when something is holding the day back, and when nothing is.
    otherwise: 'Otherwise fine',
    nothing: 'Nothing holding it back',
    // The ceilings, as banners above the rest.
    caps: {
      deep: (s: string) => ({ title: `Deep new snow: ${s}`, text: 'This much fresh snow holds the whole score down.' }),
      rain: (mm: string) => ({ title: `Rain today: ${mm}`, text: 'Rain while you are out holds the whole score down.' }),
    },
    // A factor holding the day back, said as what is wrong with it.
    rows: {
      colder: 'Colder than you like',
      warmer: 'Warmer than you like',
      notMuchNew: 'Not much new snow',
      tooMuchNew: 'More new snow than you like',
      little3d: 'Little snow in 3 days',
      little7d: 'Little snow in 7 days',
      crust: 'Crust from a thaw',
      slush: 'Slush',
      windy: 'Windier than you like',
      // Wind that is costing points while still under the user's limit.
      breezy: 'Breezy',
      rain: 'Rain',
      rainIced: 'Rain that refroze',
      rainRecent: 'Rain in the last 3 days',
      fallOnTrack: 'Snow falling on the track',
      fallTooMuch: 'More snow falling than you like',
      fallNotMuch: 'Not much snow falling',
      flatLight: 'Flat light',
    },
    // The other factors, a few words each: "−4°C · wind 12 km/h · 80% cloud".
    // What there is none of is left out: no crust, no rain, no snow falling
    // or only flurries (Dec 2026, questions 60 and 61).
    fine: {
      newSnow: (s: string) => `${s} new`,
      threeDay: (s: string) => `${s} in 3 days`,
      sevenDay: (s: string) => `${s} in 7 days`,
      lightCrust: 'light crust',
      slush: 'slush',
      wind: (w: string) => `wind ${w}`,
      rain: (mm: string) => `${mm} rain`,
      rainRecent: (mm: string) => `${mm} rain in 3 days`,
      rainIced: (mm: string) => `${mm} rain in 3 days, refrozen`,
      // "light snow falling": the word is one of `falling` below.
      falling: (word: string) => `${word} snow falling`,
      cloud: (pct: number) => `${pct}% cloud`,
    },
    // Snow falling through the ski day, in words (TUNING.snowWords): the
    // value of a snow-falling row, and the word in "light snow falling".
    falling: { none: 'none', flurries: 'flurries', light: 'light', moderate: 'moderate', heavy: 'heavy' },
    // The line at the foot of the detail while the modelled snowpack is thin
    // or bare (Dec 2026, questions 47 and 62; it was a note under the day's
    // numbers until then). It never changes the score.
    snowpack: {
      // "Snowpack (not scored): Thin in the forecast model — check the hill’s report ›"
      inModel: 'in the forecast model',
      sep: ' — ',
      // Opens the place's web site; a place without one gets the second.
      check: 'check the hill’s report ›',
      checkNoSite: 'check the hill’s own report.',
      // What VoiceOver reads for the line when it is a link.
      linkLabel: (said: string) => `${said}. Check the hill’s report on its web site.`,
    },
    rest: (parts: string[]) => parts.join(' · '),
    // What VoiceOver reads: "Windier than you like, 28 km/h"; "Otherwise fine: −4°C, wind 12 km/h".
    rowLabel: (label: string, value: string) => `${label}, ${value}`,
    restLabel: (kicker: string, parts: string[]) => `${kicker}: ${parts.join(', ')}`,
  },

  // Today's hours, under the answer.
  hourGrid: {
    title: 'Today, hour by hour',
    // Spoken by VoiceOver for one hour of the strip.
    cellLabel: (hour: string, band: string, score: number | null) =>
      score === null ? `${hour}, no forecast` : `${hour}, ${band}, ${score}`,
    noForecast: 'no forecast',
    // The line under the strip for the tapped hour: "3 PM · Fair 62 · 2°C · wind 30 km/h".
    line: (parts: (string | null)[]) => parts.filter(Boolean).join(' · '),
    scored: (band: string, score: number) => `${band} ${score}`,
    wind: (w: string) => `wind ${w}`,
    rain: (mm: string) => `rain ${mm} mm`,
    // The hour's snow, with its unit: "snow 0.6 cm".
    snow: (amount: string) => `snow ${amount}`,
  },

  // The factor names in a "Not right?" email's "Behind the score" line, with
  // each factor's value and 0–100; the Why? card says it in words instead.
  breakdown: {
    temp: 'Temperature',
    newSnow: 'New snow, 24 h',
    deepSnow: 'Deep new snow',
    rainToday: 'Rain today',
    threeDay: 'Snowfall, 3 days',
    sevenDay: 'Snowfall, 7 days',
    freezeThaw: 'Freeze–thaw',
    // The value is the low and high over the day and the two before it.
    freezeThawRange: (lo: string, hi: string) => `${lo} to ${hi}`,
    wind: 'Wind',
    rain: 'Rain',
    // Rain that refroze: "10.1 mm, 3 d · ice".
    rainIced: (value: string) => `${value} · ice`,
    snowFalling: 'Snow falling',
    cloud: 'Cloud cover',
    // Also leads the Why? detail's snowpack line, and the email's: "Snowpack (not scored): Thin".
    snowpack: 'Snowpack (not scored)',
    surface: 'Surface (not scored)',
  },

  // There is no sentence under the dial (removed Nov 2026); these are what is
  // left of it: the card for a place without the activity, and a day with no forecast.
  verdict: {
    doesNotDo: (name: string, activity: string) => `${name} does not do ${activity}.`,
    noForecast: 'No forecast for this day yet.',
  },

  fall: {
    downhill: (tol: number) => `Snow coming down is a bonus on the hill — your appetite is set to ${tol}%.`,
    snowshoe: (tol: number) => `Snowing while you are out is fine, even nice — set to ${tol}%.`,
    nordic: (tol: number) => `Snow filling the track while you are in it is slow going — your tolerance is ${tol}%.`,
    labelOut: 'Snow while you are out',
    labelTolerance: 'Tolerance for snowing',
  },

  snowPref: {
    labelDownhill: 'Powder appetite',
    labelSnowshoe: 'Fresh snow wanted',
    labelNordic: 'New snow tolerance',
    hintDownhill: (amount: string) => `A great day needs about ${amount} of fresh — more is always better.`,
    hintSnowshoe: (amount: string) => `About ${amount} is your ideal; more is still fine.`,
    hintNordic: (amount: string) => `Past about ${amount} of unpacked snow it stops being fun.`,
  },
};
