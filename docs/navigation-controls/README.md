# Navigation and form fixes — 11 November 2026

## Changes

- Removed the page-wide React ViewTransition boundary from AppShell. Background data transitions previously shared that boundary with bottom-tab navigation. Removed the extra document cross-fade and the list entrance stagger on mount. Collection-specific shared-element transitions remain.
- Navigation indicators mount at their final state. Tab routes prefetch on intent.
- Settings initializes profile, preferences, style and city choices from the existing account-scoped cache; returning to the page no longer deliberately starts with null data and a skeleton.
- Added one select-only combobox used by all 10 former native selects in garment details, settings and collection creation. Choices expand within the scrolling form, with 48px rows and bounded scrolling; no OS popup or clipped portal.
- Added Arrow keys, Home/End, Enter, Escape, typeahead, pointer choice, click-away dismissal and disabled-state handling. Select cancellation does not close the parent sheet.
- Unified input/select/textarea typography, outlines, radii and spacing. Removed the nested tinted garment-details panel. Added internal sheet padding so focus outlines are not clipped.

## Verification

Browser checks used mock authentication and the existing sample wardrobe. Visited Today, Closet, Discover, Saved and You; inspected garment editing, collection creation and settings controls. Opened the warmth list and verified Escape closes it while retaining the editor, then a second Escape closes the editor. No item or preference changes were saved. At 320px, document width matched viewport width.

Regression tests cover select keyboard commitment, Escape cancellation and event propagation, typeahead and pointer selection. Run `pnpm check`, `pnpm build`, and `pnpm --filter @closet/web pwa:audit` to reproduce automated validation.

This review addresses the observed navigation/form defects; it is not a claim that every possible app defect or assistive-technology/device combination has been tested.

![Garment fields with the expanded warmth selector](garment-fields.png)
