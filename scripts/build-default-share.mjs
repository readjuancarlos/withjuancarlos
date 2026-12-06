// Draws the site-wide share image (what the homepage and every non-blog page show when a link is
// shared) and saves it to images/. Run it by hand when the wording changes:
//
//   npm run share:default
//
// Then point the pages at the new file (see "Share image" in docs/swearing-in-content-update.md).
// Use a NEW file name each time: Facebook, X and LinkedIn cache images by URL, so reusing a name
// keeps showing the old picture on links that were shared before.

import { writeFileSync } from "node:fs";
import { renderDefaultCard } from "./lib/share-card.mjs";

const FILE = "images/share-trustee-elect.png";

const png = await renderDefaultCard({
  ribbon: ["School Board", "Trustee-Elect"],
  slogan: ["Keep Our", "Schools Open!"],
});

writeFileSync(FILE, png);
console.log(`Wrote ${FILE} (1200x630, ${Math.round(png.length / 1024)} KB)`);
