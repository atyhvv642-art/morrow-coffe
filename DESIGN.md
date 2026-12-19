# Morrow Coffee — design direction

## Reference and identity

The supplied Harth Coffee screenshot is the primary composition and art-direction reference: a full-bleed architectural hero with overlay navigation and a left-aligned editorial headline; a four-image seasonal showcase; a three-part story spread with dark copy, full photograph, and a quiet light panel; a slim principles row; and a dark typographic footer. Morrow keeps its own name, `m.` mark, Russian copy, photography, product details, and interactions. The reference's logo, statistics, product names, and identity are not reused.

## Morrow visual system

Newsreader display type pairs with DM Sans navigation and utility copy. Espresso and chocolate grounds alternate with warm ivory and muted beige. Caramel is reserved for italic display emphasis and small annotations. Architectural café light carries the first scene; four drink and pastry photographs carry the seasonal showcase; a cup-on-table photograph carries the story; and the remaining filter-coffee and cookie photos form a small editorial still-life alongside the full menu. No image repeats in the page composition. The complete menu uses typographic rows so the photography remains the focus of the preceding showcase.

The hero and page disclose the portfolio concept. Address, hours, prices, products, and operating statements are illustrative. No metrics, customer counts, review score, or unverified locations are claimed. The map action opens the existing Google Maps query for the sample address. The order dialog produces a local copyable summary only.

## Motion

The page-load sequence reveals the hero photograph with a horizontal clip and brings in its text in staggered beats. The product photos respond to hover, the story photograph moves by a small scroll-linked offset on desktop, and the seasonal cards reveal in a short stagger as they enter view. Reduced-motion preferences disable authored motion. JavaScript uses browser APIs already available; there is no animation framework dependency.

## Responsive composition

- Wide screens: full-width photo hero, four seasonal images, three-part story spread, four-column principles strip, and two-column menu list.
- Tablet: compact two-column seasonal showcase and a two-panel story composition.
- Phone: dedicated tall hero crop, two-column seasonal cards, stacked story image and text, two-column principles, single-column menu rows, and compact dropdown navigation.
- Hero and story switch to the existing mobile image variants at the small-screen breakpoint. Product image `srcset` offers 360px and 800px assets.

## Local media provenance

All 16 JPEGs under `images/` are the locally stored AI-generated photographs prepared for the Morrow Coffee project in an earlier project step. They are reused from the project; no image URL depends on an external host.

| Group | Assets |
| --- | --- |
| Café architecture | `cafe-interior.jpg`, `cafe-interior-mobile.jpg` |
| Coffee in morning light | `hero-coffee.jpg`, `hero-coffee-mobile.jpg` |
| Menu photographs | `cappuccino.jpg`, `cappuccino-360.jpg`, `filter-coffee.jpg`, `filter-coffee-360.jpg`, `espresso-tonic.jpg`, `espresso-tonic-360.jpg`, `matcha-latte.jpg`, `matcha-latte-360.jpg`, `croissant.jpg`, `croissant-360.jpg`, `chocolate-cookie.jpg`, `chocolate-cookie-360.jpg` |

## Finish review

- JavaScript syntax is checked with `node --check script.js`.
- Static checks verify image paths, in-page anchors, IDs, product/filter hooks, and CSS structure.
- Live browser and physical-device visual inspection are currently blocked because the available preview tab's `file://` navigation is rejected by browser policy. The mobile composition has been reviewed from the responsive CSS rules; it has not been validated by device screenshots or touch testing.
