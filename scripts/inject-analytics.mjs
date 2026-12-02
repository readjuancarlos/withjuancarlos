import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const files = [
  "index.html",
  "find-my-area/index.html",
  "join/index.html",
  "press/index.html",
  "privacy/index.html",
  "terms/index.html",
  "updates/index.html",
  "welcome/index.html",
];

function absolute(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  return `/${path}`;
}

let analytics = {};
const raw = process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG;
if (raw) {
  try {
    analytics = JSON.parse(raw).analytics || {};
  } catch {
    console.error("VERCEL_OBSERVABILITY_CLIENT_CONFIG is not valid JSON");
    process.exit(1);
  }
}

const scriptSrc = absolute(analytics.scriptSrc) || "/va/script.js";
const viewEndpoint = absolute(analytics.viewEndpoint) || "/va/view";
const eventEndpoint = absolute(analytics.eventEndpoint) || "/va/event";

const tag = `    <script
      defer
      src="${scriptSrc}"
      data-sdkn="@vercel/analytics"
      data-sdkv="2.0.1"
      data-view-endpoint="${viewEndpoint}"
      data-event-endpoint="${eventEndpoint}"
    ></script>`;

const snippet =
  /[ \t]*<script\s+defer\s+src="[^"]+"\s+data-sdkn="@vercel\/analytics"\s+data-sdkv="2\.0\.1"(?:\s+data-view-endpoint="[^"]*")?(?:\s+data-event-endpoint="[^"]*")?\s*><\/script>/;

for (const file of files) {
  const html = readFileSync(file, "utf8");
  if (!snippet.test(html)) {
    console.error(`Analytics snippet not found in ${file}`);
    process.exit(1);
  }
  writeFileSync(file, html.replace(snippet, tag));
}

const outputEntries = [
  "index.html",
  "styles.css",
  "script.js",
  "favicon.ico",
  "favicon-32.png",
  "apple-touch-icon.png",
  "images",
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

console.log(`Vercel Web Analytics script: ${scriptSrc}`);
