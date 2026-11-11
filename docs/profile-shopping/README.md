# Profile, loading states, and public shopping

## Behavior

The profile overview presents identity and three preference rows. Each opens a focused bottom sheet; cancelling restores its draft, saving writes only the relevant preference group. All existing city, language, temperature, style, fit, comfort, preview, demo and authentication controls remain available.

Skeletons now have dedicated closet, outfit, collection, collection-picker, profile, discovery, shop and authentication layouts. Outfit placeholders no longer add duplicate weather or occasion controls. Preview generation reserves its image area. Shimmer contrast is reduced and respects reduced motion.

Discover separates outfit ideas from shopping. The stylist also offers an optional shop panel after recommendations. Public products are explicitly outside the user's wardrobe; there is no claim that a shop item is owned or an exact match to a generated look. Category selection is explicit, without inferring gender.

## Public catalog adapter

`GET /v1/discover/offers?category=shirt` is authenticated. Supported categories: basics, shirt, jacket, trousers, loafers. Server-side requests go only to `https://api.digikala.com/v1/search/` with predefined category queries. No wardrobe, identity or chat data is sent to the merchant.

The public response was inspected on 2026-11-11. It is undocumented and is not a guaranteed merchant API. The adapter validates fields, filters unavailable/invalid entries, allows only the observed Digikala image host, constructs canonical product links from numeric IDs, returns at most eight products, times out after five seconds, deduplicates in-flight queries and caches for fifteen minutes. Failed refreshes may return explicitly stale prices for up to one day. Cold failures return an honest unavailable state.

Prices are stored in rial and divided by ten for display in toman. The displayed price belongs to the source's default variant, whose size/color description and seller are available under details. Every result shows its observation time and asks users to check final price, size and stock at the store. This is not checkout or an affiliate integration. Product images are loaded directly from the merchant CDN with no referrer; they require a connection unless already browser-cached. Account-scoped offline API snapshots preserve previously viewed product details and their timestamps.

Banimode and Digistyle are not connected. Add independently verified adapters rather than presenting sample products as purchasable inventory. Existing sample lookbook remains explicitly labelled.

## Validation

See accompanying screenshots for the mobile profile, editor and shop. Verified at 390 × 844 in English and Persian: overview, modal controls, cancel/focus restoration, locale save and live shop results. Reviewed all eight skeleton variants in an isolated temporary gallery; the gallery route was removed. The first observed T-shirt listing (DKP-2532149) matched its merchant page at 685,000 toman, seller ماییلدا, navy / M.

`pnpm check` passed: formatting, lint, typecheck, 161 tests and Knip. Existing lint warnings and Knip configuration hints remain. One intermediate run encountered an existing upload-test React/jsdom teardown error after all assertions passed; the subsequent full run passed cleanly.

Production build and `pnpm --filter @closet/web pwa:audit` passed. The rebuilt service worker precaches 59 files (1170.24 KiB); audit reports 321.4 KiB gzipped JavaScript. This is build validation, not a new field Core Web Vitals measurement.
