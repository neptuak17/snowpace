---
title: How scores work
description: What Snowpace looks at to score a day, and how your own settings come into it.
---
{{diagram:score}}

## 1. The forecast

For each place, Snowpace fetches an hourly mountain forecast: {{weather.pastDays}} days back and {{weather.forecastDays}} days ahead. Downhill areas get two, at the base and at the summit, combined into one, with snow and rain taken mostly from the summit; nordic centres get one at mid elevation. See [Weather forecasts](/guide/weather-forecasts/).

## 2. Eight weather factors

From the forecast, Snowpace looks at eight things for each day:

{{list:factors}}

Four of them are measured against your own settings: temperature, wind, new snow, and snow falling. See [Your settings](/guide/your-settings/).

## 3. Judged for your activity

The same weather means different things on different gear: wind matters more on an open skate lane than on a sheltered snowshoe trail, and fresh snow is a gift on a downhill run but slow going in a set track. So each activity weighs the eight factors in its own way.

## 4. Rain and deep new snow

No amount of sunshine makes up for skiing in the rain, so rain while you're out holds the whole score down, for every activity. See [Rain and ice](/guide/rain-and-ice/). For skate and classic, a big dump of new snow holds the score down too, until the trails are packed and reset. See [Deep new snow](/guide/snowpack-and-deep-snow/#deep-new-snow).

## 5. The score, and why

What comes out is the score, shown with its [band](/guide/the-score/). **{{ui.why.show}}** under the dial lists [what's holding it back](/guide/why/) that day, the costliest first.

## The snowpack is a note, not part of the score

The forecast model's snow depth knows nothing about snowmaking or grooming, and early in the season it has open hills bare. So it doesn't change the score. When it looks thin, **{{ui.why.show}}** says so in a note and points you to the place's own report. See [Snowpack](/guide/snowpack-and-deep-snow/#snowpack).

## See it in action

The sample days on the [Snowpace home page](/) run the app's own scoring on made-up weather: pick a day and an activity, and watch the answer change.
