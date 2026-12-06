// Step 1 of the build: copy the static site into public/ and point each page's
// Web Analytics tag at this project's script path (see scripts/lib/analytics.mjs).
// Step 2 (scripts/build-blog.mjs) adds the generated Board Notes pages.
// Source files are never modified; only the copies in public/ are.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { analyticsTag, scriptSrc } from "./lib/analytics.mjs";

const pages = [
  "index.html",
  "about/index.html",
  "find-my-area/index.html",
  "join/index.html",
  "press/index.html",
  "privacy/index.html",
  "terms/index.html",
  "updates/index.html",
  "welcome/index.html",
];

const outputEntries = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.ico",
  "favicon-32.png",
  "apple-touch-icon.png",
  "images",
  "about",
  "find-my-area",
  "join",
  "press",
  "privacy",
  "terms",
  "updates",
  "welcome",
];

rmSync("public", { recursive: true, force: true });
mkdirSync("public");
for (const entry of outputEntries) {
  cpSync(entry, `public/${entry}`, { recursive: true });
}

const snippet =
  /<script\s+defer\s+src="[^"]+"\s+data-sdkn="@vercel\/analytics"\s+data-sdkv="2\.0\.1"(?:\s+data-view-endpoint="[^"]*")?(?:\s+data-event-endpoint="[^"]*")?\s*><\/script>/;

for (const page of pages) {
  const file = `public/${page}`;
  const html = readFileSync(file, "utf8");
  if (!snippet.test(html)) {
    console.error(`Analytics snippet not found in ${page}`);
    process.exit(1);
  }
  writeFileSync(file, html.replace(snippet, () => analyticsTag));
}

console.log(`Vercel Web Analytics script: ${scriptSrc}`);
