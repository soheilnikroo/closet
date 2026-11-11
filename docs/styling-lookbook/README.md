# Guided styling and Discover lookbook

## Product flow

The header's **Style me** action opens `/suggestions`. Two button-based questions ask for occasion and style. The resulting screen presents one outfit at a time with swipe and button alternatives. Right/Save opens the existing collection picker; successful collection saving advances to the next look. Left/Not for me records feedback and advances. Users can change answers, retry failures or request another edit after the deck ends. No text entry is required.

The existing chat API receives the two choices, uses the user's actual wardrobe, and returns recommendations. Requested styles now feed the outfit-ranking inputs, rather than appearing only in parsed intent. Explicit choices affect ranking; they do not guarantee that a limited wardrobe contains a matching garment.

## Closet cards

Cards expose category, season badges, and an outlined brand badge when provided. Multiple seasons are summarized with a remaining-count indicator. Unknown brands are not invented; additional personal labels remain available.

## Discover

The primary feed presents complete sample looks in a staggered two-column layout. Every constructed look requires a top, bottom and footwear; outerwear is optional. Stable IDs survive product ordering changes. Looks can be saved, filtered, opened to inspect their pieces, and passed as inspiration into the guided stylist. Individual products and wardrobe-gap suggestions remain secondary disclosures.

This is an inspiration catalog using the existing sample illustrations, not a live storefront. There are no invented prices, stock claims or purchase links. A real shopping integration needs merchant data and links. Saved Discover looks remain inspiration bookmarks; personal outfit collections continue to contain actual wardrobe recommendations.

## Verification

- Browser: garment metadata, both guided questions, real local API generation with mock AI, collection-picker opening, look details, inspiration-to-stylist handoff, 390px and 320px layouts.
- Regression coverage: questions require no text entry; skip advances through generated recommendations; requested style reaches ranking; incomplete catalogs do not produce purported full outfits; save IDs stay stable on reorder.
- New copy is supplied in English and Persian. Full real-device assistive-technology and paid-provider tests were not performed.
- The local preview uses a same-origin API proxy; no paid AI credentials were changed.

See [AI provider recommendation and configuration](ai-provider.md).

![Guided styling](stylist-question.png)
![Suggestions](suggestions.png)
![Discover lookbook](discover-lookbook.png)
![Closet badges](closet-badges.png)
