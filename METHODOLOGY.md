# Shine Index methodology

Shine Index answers one everyday question: *given today's weather, how quickly is a typical face likely to look shiny?* It is deliberately simple, transparent and easy to argue with.

## Why weather matters for shine

Visible facial shine comes from a mix of skin oil (sebum) and sweat sitting on the surface. Two weather effects push in the same direction:

1. **Heat** raises sweat output and softens sebum so it spreads more easily across the skin.
2. **Muggy air** (high dew point, high humidity) slows evaporation, so sweat and oil stay on the surface instead of drying off.

UV and direct sun add heat load on the skin, so they get a small weight.

## Formula

For each hour:

```
score = 5 * ramp(dewPointC, 10, 24)
      + 3 * ramp(temperatureC, 18, 34)
      + 1 * ramp(relativeHumidity, 40, 85)
      + 1 * min(uvIndex / 10, 1)
```

`ramp(x, a, b)` is 0 below `a`, 1 above `b`, and linear in between. The total is capped at 10 and rounded to one decimal.

The **daily Shine Index** is the highest hourly score between 8 AM and 8 PM local time, because that is when most people are out and care about how they look. The hour where it happens is reported as the **peak shine hour**.

## Why these weights

- **Dew point gets half the points.** Relative humidity alone is misleading: 90 % humidity on a 5 °C morning feels dry on the skin, while 60 % at 33 °C feels sticky. Dew point captures absolute moisture, which is what controls evaporation. Weather services commonly describe dew points around 16 °C (60 °F) as starting to feel sticky and above about 21 °C (70 °F) as oppressive; the ramp spans 10 °C to 24 °C to cover that range.
- **Temperature gets 3 points**, ramping from mild (18 °C / 64 °F) to very hot (34 °C / 93 °F).
- **Relative humidity and UV get 1 point each** as tie-breakers.

## What it is not

- Not a measurement of anyone's skin. Skin type, age, hormones, skincare, makeup, diet and medication all matter more for a given person than the weather.
- Not medical or dermatological advice.
- Not validated against a clinical dataset. The weights are reasoned defaults, published openly so anyone can test and improve them.

## Data

- Hourly temperature, relative humidity, dew point and UV index: [Open-Meteo Forecast API](https://open-meteo.com/en/docs) (CC BY 4.0).
- City search: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api).

## Proposing changes

Open an issue with the change, the reasoning, and any sources. Weight changes should come with an update to `shine.test.mjs` so the expected outputs stay explicit.
