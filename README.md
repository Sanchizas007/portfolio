# Portfolio

Static one-page site: `index.html` + `styles.css` + `app.js`. No build step.
All projects live in [`projects.json`](projects.json); adding a release means adding one entry and pushing to `main`.

## Project entry

```json
{
  "name": "Example",
  "platform": "ios",
  "language": "Swift · SwiftUI",
  "status": "live",
  "description": "One or two sentences.",
  "featured": true,
  "boardName": "Short name for the hero board (optional)",
  "screenshots": ["img/example-1.png", "img/example-2.png"],
  "links": [
    { "label": "App Store", "url": "https://apps.apple.com/..." },
    { "label": "Source", "url": "https://github.com/..." }
  ],
  "theme": { "stage": "#e5483b", "stamp": "#ffffff", "screen": "#0e0e10", "ink": "#3a3a40", "accent": "#ff6a55" }
}
```

- `platform`: `ios`, `web`, `game` or `desktop` (`platformLabel` overrides the label on the card, e.g. `macOS`).
- `status`: `live` (Departed), `review` (Boarding), `dev` (Scheduled), `tool` (Depot).
- `icon`: a square app icon in `icons/` (about 176 px JPEG is enough). When set, the card shows the icon on the `theme.stage` colour instead of phones.
- `screenshots`: up to two images in `img/`. Without `icon` or `screenshots` the card shows abstract phones painted with `theme`.
- A link without `url` is shown as a plain label (for example "Waiting for App Review").
