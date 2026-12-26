---
title: The Why? detail
description: What's holding a score back, in words, and how to read the detail inside the answer.
---
Tap **{{ui.why.show}}** under the dial to see what's behind the score. The detail opens inside the answer, and **{{ui.why.hide}}** closes it. It stays open on every screen until you close the app, and starts closed the next time.

## Holding it back

**{{ui.why.holding}}** lists what's pulling the score down, each said as what's wrong ("{{ui.why.rows.windy}}") with the day's value beside it. The one costing the score most comes first. That isn't always the one furthest off: some factors matter more to a day than others.

- Usually the list is the costliest factor, then anything else that's well off today.
- On an {{ui.bands.hi}} day, it's just the costliest one.
- On the very best days, nothing is listed.

The dot beside each is red when that factor is bad today, and amber when it's more of a knock.

## Otherwise fine

Everything else goes on one line under **{{ui.why.otherwise}}**, a few words each: the temperature, new snow, wind, cloud and so on. None of it is costing the score much. What there's none of is left out, so the line doesn't mention rain on a dry day, crust when there's none, or snow falling when there's no more than a few flurries. When nothing is holding the day back, the line is headed **{{ui.why.nothing}}**.

Snow falling through the day is said in words: {{ui.why.falling.light}}, {{ui.why.falling.moderate}} or {{ui.why.falling.heavy}}, as in "{{ui.why.falling.light}} snow falling".

## Deep new snow and rain today

These two hold the whole score down, so when one is doing that, a banner leads the detail:

- **{{ui.breakdown.deepSnow}}:** skate and classic only, after a big snowfall.
- **{{ui.breakdown.rainToday}}:** rain while you're out, with the millimetres.

See [Deep new snow](/guide/snowpack-and-deep-snow/#deep-new-snow) and [Rain and ice](/guide/rain-and-ice/).

## Shown, but not scored

The detail ends with what Snowpace shows but leaves out of the score:

- **{{ui.breakdown.snowpack}}:** when the forecast model has the snowpack thin, this says {{ui.coverage.thin}} or {{ui.coverage.bare}}, and links to the place's web site so you can check the hill's own report. It's the only place Snowpace mentions it. See [Snowpack](/guide/snowpack-and-deep-snow/#snowpack).
- **{{ui.breakdown.surface}}:** for classic and skate, a word for what the weather is likely doing to the snow surface. See [The Surface row](/guide/surface/).

## The words in the list

| What it says | The factor |
| --- | --- |
| {{ui.why.rows.colder}}, {{ui.why.rows.warmer}} | Temperature, against your ideal |
| {{ui.why.rows.notMuchNew}}, {{ui.why.rows.tooMuchNew}} | New snow in the 24 hours up to midday, against the amount you want, or will put up with |
| {{ui.why.rows.little7d}}, {{ui.why.rows.little3d}} | Recent snowfall, for how fresh the surface is: over a week for downhill, three days for the rest |
| {{ui.why.rows.crust}}, {{ui.why.rows.slush}} | [Freeze–thaw](/guide/freeze-thaw/), with the low and high over three days |
| {{ui.why.rows.windy}}, {{ui.why.rows.breezy}} | Wind, against your limit: over it, or under it but already costing the score |
| {{ui.why.rows.rain}}, {{ui.why.rows.rainRecent}}, {{ui.why.rows.rainIced}} | [Rain](/guide/rain-and-ice/): a trace today, or rain before the day's skiing, over three days. More than a trace while you're out is the banner above. |
| {{ui.why.rows.fallOnTrack}}, {{ui.why.rows.fallTooMuch}}, {{ui.why.rows.fallNotMuch}} | Snow falling while you're out, against your setting: {{ui.why.falling.none}}, {{ui.why.falling.flurries}}, {{ui.why.falling.light}}, {{ui.why.falling.moderate}} or {{ui.why.falling.heavy}} |
| {{ui.why.rows.flatLight}} | Cloud cover |

Temperature, wind, cloud and snow falling are daytime averages, over the same hours as the hour strip, {{derived.hourStrip.from}} to {{derived.hourStrip.to}}.

With VoiceOver, each item in the list is read as one, and so is the line under it.

While the detail is open, **{{ui.verdictFeedback.title}}** sits at the foot of the answer. If the list doesn't fit the day, tap it and choose "{{ui.verdictFeedback.issues.reason}}". See [Not right?](/guide/not-right/).
