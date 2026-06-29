# gloved · scent-finder quiz funnel

A mobile-first **scent-recommendation quiz funnel** built as a concept demo for
[gloved](https://www.gloved.co.uk) — a London hand & body care brand.

This is a **sales conversion funnel** (Meta ads → Shopify), not lead-gen. It
overcomes purchase objections (right scent, product suitability) through a short,
logical question flow and routes each visitor to the correct real Starter Set.

## Highlights

- **5-question quiz** with progress bar, Back button, and smooth transitions.
- **Deterministic scent-matching**: Q3 (mood) is the primary driver; Q2
  ("sensitive") hard-overrides to Unscented. Q1/Q4/Q5 personalise the result.
- **Result screen** with a "Because you told us…" reasoning line, tailored
  objection-busting reassurances, the correct real product CTA (opens in a new
  tab), an optional (non-gating) 10%-off email field, and a retake link.
- **Analytics layer** (`src/analytics.ts`) — pushes to `window.dataLayer` (GA4 /
  GTM) and fires `window.fbq` (Meta Pixel). Events: `quiz_start`,
  `question_answered`, `quiz_complete`, `cta_click`. GA4/Pixel ID drop-in points
  are documented inline.

## Stack

Vite + React + TypeScript + Tailwind CSS (v3.4.17). No backend.

## Run locally

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
```

## Where to add your tracking IDs

See the comment block at the top of `src/analytics.ts` for the exact GA4 / GTM
and Meta Pixel snippets to paste into `index.html`.

---

Independent concept demo built for gloved by Tobias Brown · not affiliated with
gloved / Tom Daxon.
