# Shine Index

**How shiny will your face get today?** Shine Index is a free, open-source web tool that turns local weather into a 0-10 face-shine score and shows the hour your T-zone is most likely to shine.

- Official hosted tool: https://pleasingcare.com/shine-index/
- GitHub Pages mirror: https://rocksit2013.github.io/shine-index/
- No sign-up, no API key, no tracking. One HTML file and one small JavaScript module.
- Weather data from [Open-Meteo](https://open-meteo.com/) (free, CC BY 4.0).

## What it does

1. Search any city (or use your location, which never leaves your browser).
2. Get today's **Shine Index** (0-10), the **peak shine hour**, and an hourly chart.
3. See **today's shiniest US cities** on a live leaderboard.
4. Share your score or **embed a small widget** on your own blog or salon site.

| Score | Level | What it usually feels like |
|---|---|---|
| 0-2 | Low | Matte-friendly day |
| 2-4 | Mild | A little shine by late afternoon |
| 4-6 | Moderate | Some T-zone shine by midday |
| 6-8 | High | Shine within a few hours outdoors |
| 8-10 | Very High | Hot, muggy air; shine shows up fast |

## How the score works

The daily score is the highest hourly score between 8 AM and 8 PM local time. Each hour adds up four parts:

| Input | Points | Ramp |
|---|---|---|
| Dew point | up to 5 | 10 °C (50 °F) to 24 °C (75 °F) |
| Temperature | up to 3 | 18 °C (64 °F) to 34 °C (93 °F) |
| Relative humidity | up to 1 | 40 % to 85 % |
| UV index | up to 1 | 0 to 10 |

Dew point carries the most weight because it is the best single measure of how muggy the air feels: when the air is already full of moisture, sweat evaporates slowly and stays on the skin with the face's natural oil. Full reasoning and limits are in [METHODOLOGY.md](METHODOLOGY.md).

The formula lives in [`shine.js`](shine.js) and is covered by tests:

```bash
node shine.test.mjs
```

## Embed it

Any page can show a live widget for a city:

```html
<iframe src="https://rocksit2013.github.io/shine-index/?lat=29.760&lon=-95.370&name=Houston%2C%20TX&embed=1"
        width="420" height="330" style="border:0;max-width:100%" title="Shine Index" loading="lazy"></iframe>
```

URL options: `lat`, `lon`, `name`, `city` (search by name), `units=f|c`, `embed=1`.

## Run it yourself

It is a static site. Serve the folder with anything:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Or fork the repo and turn on GitHub Pages.

## Use the formula in your own code

```js
import { shineScore, summarizeDay } from './shine.js';

shineScore({ tempC: 30, rh: 75, dewC: 23, uv: 8 }); // 8.5
```

## Limits

Shine Index is a weather-based estimate for everyday planning. It does not measure your skin, it is not medical advice, and individual skin varies a lot. Indoor air conditioning, exercise, skincare and makeup all change real-world results.

## Contributing

Ideas and pull requests are welcome, especially better weights backed by published research, more locales, and accessibility improvements. Please open an issue first for formula changes so the reasoning stays documented.

## Credits

- Weather and geocoding: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0)
- Built and maintained by [PleasingCare](https://pleasingcare.com/), a small brand that makes oil blotting paper.

## License

[MIT](LICENSE)
