/**
 * analytics.ts
 * ----------------------------------------------------------------------------
 * Lightweight, dependency-free analytics layer for the gloved scent-finder.
 *
 * Every event is:
 *   1. pushed to window.dataLayer  (Google Tag Manager / GA4 ready)
 *   2. forwarded to window.fbq     (Meta Pixel ready, fired as a custom event)
 *   3. logged to the console       (so the funnel is observable in the demo)
 *
 * ----------------------------------------------------------------------------
 * >> DROP IN YOUR IDS HERE <<
 *
 *   GA4 / Google Tag Manager:
 *     Add the GTM/GA4 snippet to index.html <head>. Replace G-XXXXXXXXXX:
 *       <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
 *       <script>
 *         window.dataLayer = window.dataLayer || [];
 *         function gtag(){dataLayer.push(arguments);}
 *         gtag('js', new Date());
 *         gtag('config', 'G-XXXXXXXXXX');
 *       </script>
 *
 *   Meta Pixel:
 *     Add the Pixel base code to index.html <head>. Replace YOUR_PIXEL_ID:
 *       fbq('init', 'YOUR_PIXEL_ID');
 *       fbq('track', 'PageView');
 *
 * Once those snippets are present, the calls below light up automatically —
 * no further code changes required.
 * ----------------------------------------------------------------------------
 */

type AnalyticsPayload = Record<string, string | number | boolean | undefined>

export type AnalyticsEvent =
  | 'quiz_start'
  | 'question_answered'
  | 'quiz_complete'
  | 'cta_click'

declare global {
  interface Window {
    dataLayer?: AnalyticsPayload[]
    fbq?: (...args: unknown[]) => void
  }
}

/**
 * Fire a funnel event. Safe to call before any pixel/tag is installed —
 * it simply queues into dataLayer and no-ops on the pixel side.
 */
export function track(event: AnalyticsEvent, payload: AnalyticsPayload = {}): void {
  const data: AnalyticsPayload & { event: AnalyticsEvent } = {
    event,
    ...payload,
  }

  // 1. GA4 / GTM
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push(data)
  }

  // 2. Meta Pixel (fired as a trackCustom so it shows in Events Manager)
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('trackCustom', event, payload)
  }

  // 3. Console (visible proof of the funnel during the demo)
  // eslint-disable-next-line no-console
  console.log(`[analytics] ${event}`, payload)
}
