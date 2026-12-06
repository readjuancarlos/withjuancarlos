// Vercel Web Analytics paths for this project.
//
// On Vercel, VERCEL_OBSERVABILITY_CLIENT_CONFIG holds this project's own script and
// endpoint paths. They are not on the common /_vercel/insights/* path, so ad blockers
// don't block them. Locally the variable is unset and the generic /va/* paths are used.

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

export const scriptSrc = absolute(analytics.scriptSrc) || "/va/script.js";
export const viewEndpoint = absolute(analytics.viewEndpoint) || "/va/view";
export const eventEndpoint = absolute(analytics.eventEndpoint) || "/va/event";

/** The tag, without leading indentation. */
export const analyticsTag = `<script
      defer
      src="${scriptSrc}"
      data-sdkn="@vercel/analytics"
      data-sdkv="2.0.1"
      data-view-endpoint="${viewEndpoint}"
      data-event-endpoint="${eventEndpoint}"
    ></script>`;
