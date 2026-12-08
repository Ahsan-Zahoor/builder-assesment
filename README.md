# Bundle Builder

A React + TypeScript prototype of a multi-step security-system builder: a four-step accordion on the
left/top and a live "Your security system" review panel. Built from the Figma frames (desktop, tablet, phone).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Requires Node 20.19+ or 22.12+, or use Docker (below) and skip the Node setup entirely.

### With Docker

```bash
docker compose up --build   # http://localhost:8080
```

Or without Compose:

```bash
docker build -t bundle-builder .
docker run --rm -p 8080:80 bundle-builder
```

The image builds with Node 22 and serves the static build with nginx.

## How it works

- **Data-driven.** Everything (steps, products, variants, prices, badges, review categories, seed selection)
  lives in `src/data/products.json`. Components render from it; there is no per-product markup.
- **One store** (`src/store.tsx`, `useReducer` + context) holds `qty[productId][variantId]`, the active
  variant per product, and the open steps. Card steppers, review steppers, the "N selected" counters,
  totals and savings are all derived from it, so they cannot drift out of sync.
- **Variants** each have their own quantity. The card stepper edits whichever variant chip is active;
  every variant with a count above zero is its own line in the review panel.
- **Save my system for later** writes the configuration to `localStorage`
  (`bundle-builder:saved-system:v1`) and the app restores it on load. Saved data is validated against the
  catalog, so stale or corrupt data falls back safely.
- **Initial state** is seeded from the JSON so the app loads like the design.
- **Checkout** opens a simple confirmation dialog.

## Responsive behaviour

| Viewport | Layout |
|---|---|
| >= 1280px | Desktop frame: five cards per row, review panel below in two columns |
| 1000-1279px | Tablet frame: builder and review side by side, two horizontal cards per row |
| 768-999px | Single column, review below |
| < 768px | Phone frame: step counts shown on collapsed steps, review below |
| < 480px | Cards stack image-over-content |

## Decisions, tradeoffs, and gaps

- **Font:** the design uses Gilroy (commercial). I used Figtree (`@fontsource/figtree`, bundled locally) as the
  closest free match. To use Gilroy, add the font files and change `--font` in `src/index.css`.
- **Prices:** all numbers are computed from unit prices. In the Figma, the Cam Pan v3 card ($34.98 each) does not
  match its review line ($47.98 for 2), so I set the Pan unit price to $23.99 (compare-at $28.99). This reproduces the
  design's review panel and total ($187.89), but the Pan card shows $23.99 instead of the design's $34.98.
- **Steps 2-4** have no card designs in the Figma. Their cards reuse the same card component, with products
  taken from the review panel (Cam Unlimited, Motion Sensor, Sense Hub, MicroSD Card). Descriptions and the
  motion sensor / microSD unit prices for those products are my own inference from the review lines.
- The financing line ("as low as $X/mo") is derived from the total with a fixed factor (`monthlyFactor`),
  which reproduces the design's figure; it is not a real financing calculation.
- The Sense Hub is marked required: its steppers are locked. The plan is limited to quantity 1.
- Shipping is shown as a free line and is not part of the total, as in the design.
- Active variant chip styling is a light mint approximation, since the brief said not to focus on it.
- No backend (the bonus); product data is a local JSON file. No automated tests yet.
# builder-assesment
