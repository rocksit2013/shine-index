# PleasingCare Shine Index (`v1.1.0` — 100% Offline Browser-Only Climate Estimator)

Free, zero-dependency, MIT-licensed **0-to-10 daytime face-shine estimator** built by [PleasingCare](https://pleasingcare.com/shine-index/).

## Privacy & Zero-Network Design (`v1.1.0`)
- **0 outbound network requests**: Runs 100% locally in browser memory or Node.js.
- **0 geolocation / GPS prompts**: Never accesses `navigator.geolocation` and never puts `lat`/`lon` coordinates into share or embed URLs.
- **0 third-party weather API ToS restrictions**: Includes 30 public-domain (`CC0-1.0`) US city seasonal climate benchmarks plus custom local forecast inputs (`Air Temp`, `Dew Point`, `Relative Humidity %`, and `UV Index`).

## Formula Weights (0 to 10)
- **Dew point**: up to `5.0` pts (`10 °C -> 24 °C` linear ramp)
- **Air temperature**: up to `3.0` pts (`18 °C -> 34 °C` linear ramp)
- **Relative humidity**: up to `1.0` pt (`40% -> 85%` linear ramp)
- **UV index**: up to `1.0` pt (`0 -> 10` linear ramp)

## Live Tool & Dataset
- Live Interactive Estimator: https://pleasingcare.com/shine-index/
- CC0-1.0 Open Data Hub (CERN Zenodo DOI `10.5281/zenodo.25550499`): https://pleasingcare.com/open-data/

Cosmetic planning estimate only—not a skin test, live meteorological warning, or medical advice. MIT License.
