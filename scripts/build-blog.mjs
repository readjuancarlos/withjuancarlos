// Step 2 of the build: turn content/notes/*.md into
//   public/notes/index.html         the Board Notes index
//   public/notes/<slug>/index.html  one page per post (65% article, sticky 35% newsletter sidebar)
//   public/notes/<slug>/share-*.png the image shown when a post link is shared (1200x630)
//   public/notes/feed.xml           RSS feed
// and fill the "From Board Notes" block on the homepage (public/index.html).
//
// Run after scripts/inject-analytics.mjs, which creates public/. Posts marked `draft: true`
// are skipped unless INCLUDE_DRAFTS=1 (npm run build:drafts), so you can preview them locally.
// Format reference: content/README.md. Visual reference: content/notes/example-post.md.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import matter from "gray-matter";
import { Marked } from "marked";
import sharp from "sharp";
import { analyticsTag } from "./lib/analytics.mjs";
import { CARD_HEIGHT, CARD_WIDTH, renderShareCard } from "./lib/share-card.mjs";

const SITE = "https://withjuancarlos.com";
const SITE_NAME = "Juan Carlos | School Board Trustee-Elect";
const AUTHOR = "Juan Carlos Pineiro";
const DEFAULT_IMAGE = "/images/share-trustee-elect.png"; // 1200x630, used for the rest of the site
const CONTENT_DIR = "content/notes";
const INCLUDE_DRAFTS = process.env.INCLUDE_DRAFTS === "1";
const HOME_COUNT = 3;
const MORE_COUNT = 3;

// ---------- helpers ----------

function fail(message) {
  console.error(`build-blog: ${message}`);
  process.exit(1);
}

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const stripTags = (html) => html.replace(/<[^>]*>/g, "");

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Relative links and images in a post resolve from the site root. */
const rootRelative = (href) => (/^([a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(href) ? href : `/${href}`);

const absoluteUrl = (path) => (/^https?:\/\//i.test(path) ? path : `${SITE}${rootRelative(path)}`);

const formatDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

function truncate(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

// ---------- markdown ----------

function renderMarkdown(source) {
  const seen = new Map();
  const marked = new Marked({
    gfm: true,
    renderer: {
      // The page title is the only h1, so any "# Heading" in a post becomes an h2.
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth, 2), 6);
        const inner = this.parser.parseInline(tokens);
        const base = slugify(stripTags(inner)) || "section";
        const count = seen.get(base) || 0;
        seen.set(base, count + 1);
        const id = count ? `${base}-${count + 1}` : base;
        return `<h${level} id="${id}">${inner}</h${level}>\n`;
      },
      // ![alt](src "Caption") becomes a figure with a caption; without a title it is a plain image.
      image({ href, title, text }) {
        const img = `<img src="${esc(rootRelative(href))}" alt="${esc(text)}" loading="lazy" decoding="async">`;
        return title ? `<figure>${img}<figcaption>${esc(title)}</figcaption></figure>` : img;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//i.test(href) && !href.startsWith(SITE);
        const attrs = [
          `href="${esc(rootRelative(href))}"`,
          title ? `title="${esc(title)}"` : "",
          external ? 'target="_blank" rel="noopener noreferrer"' : "",
        ]
          .filter(Boolean)
          .join(" ");
        return `<a ${attrs}>${inner}</a>`;
      },
    },
  });

  return marked
    .parse(source)
    .replace(/<p>(<figure>[\s\S]*?<\/figure>)<\/p>/g, "$1")
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");
}

function plainDescription(markdown) {
  for (const block of markdown.split(/\n\s*\n/)) {
    const line = block.trim();
    if (!line || /^([#!<>|:\-*\d]|```)/.test(line)) continue;
    const text = line
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ");
    return truncate(text, 160);
  }
  return "";
}

// ---------- posts ----------

function loadPosts() {
  if (!existsSync(CONTENT_DIR)) return [];
  const posts = [];
  const slugs = new Set();

  for (const file of readdirSync(CONTENT_DIR).sort()) {
    if (!/\.(md|markdown)$/i.test(file) || file.startsWith("_")) continue;
    const where = `${CONTENT_DIR}/${file}`;
    let parsed;
    try {
      parsed = matter(readFileSync(where, "utf8"));
    } catch (error) {
      const reason = String(error.reason || error.message).split("\n")[0];
      fail(
        `${where}: the front matter (the block between the --- lines at the top) could not be read: ${reason}. ` +
          `Tip: wrap any title or description that contains a colon in "double quotes".`
      );
    }
    const { data, content } = parsed;

    const draft = data.draft === true;
    if (draft && !INCLUDE_DRAFTS) continue;

    const slug = String(data.slug || file.replace(/\.(md|markdown)$/i, "")).toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      fail(`${where}: slug "${slug}" must be lowercase letters, numbers and hyphens only.`);
    }
    if (slugs.has(slug)) fail(`${where}: another post already uses the slug "${slug}".`);
    slugs.add(slug);

    const title = typeof data.title === "string" ? data.title.trim() : "";
    if (!title) fail(`${where}: missing "title" in the front matter.`);

    // ChatGPT marks facts it could not confirm as [VERIFY: ...]. Never let those go live.
    if (!draft && /\[VERIFY\b/i.test(`${title}\n${data.description || ""}\n${content}`)) {
      fail(`${where}: still contains a [VERIFY: ...] note. Resolve it, or add "draft: true" until it is fixed.`);
    }

    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T12:00:00Z`))) {
      fail(`${where}: "date" must look like 2026-12-05 (got "${date}").`);
    }
    const updated = data.updated
      ? data.updated instanceof Date
        ? data.updated.toISOString().slice(0, 10)
        : String(data.updated)
      : date;

    const tags = (Array.isArray(data.tags) ? data.tags : String(data.tags || "").split(","))
      .map((tag) => String(tag).trim())
      .filter(Boolean);

    // A "# Title" line at the top of the body would repeat the page title, so drop it.
    const markdown = content.replace(/^\s*#[ \t]+[^\n]*\n+/, "");
    const description = String(data.description || "").trim() || plainDescription(markdown);
    const html = renderMarkdown(markdown);
    const words = stripTags(html).split(/\s+/).filter(Boolean).length;

    posts.push({
      slug,
      url: `/notes/${slug}/`,
      title,
      description,
      date,
      dateLabel: formatDate(date),
      updated,
      tags,
      image: data.image ? rootRelative(String(data.image)) : "",
      imageAlt: String(data.imageAlt || ""),
      shareImage: data.shareImage ? rootRelative(String(data.shareImage)) : "",
      shareImageAlt: String(data.shareImageAlt || ""),
      draft,
      html,
      minutes: Math.max(1, Math.round(words / 220)),
    });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

// ---------- share images ----------

const isRemote = (path) => /^https?:\/\//i.test(path);
/** "/images/x.jpg" -> "images/x.jpg" if that file is in the repo, else "". */
const localFile = (path) => {
  const file = path.replace(/^\//, "");
  return !isRemote(path) && existsSync(file) ? file : "";
};

/**
 * What a shared link shows, in order of preference:
 *   1. `shareImage` in the post's front matter (a 1200x630 image you made)
 *   2. a generated card: the post title on navy with the cover image (or Juan Carlos's portrait)
 * Generated files get a content hash in their name, so editing a title or cover gives the card a
 * new URL and social networks don't keep showing the cached old one.
 */
async function shareFor({ slug, title, image, shareImage, shareImageAlt }, label) {
  const where = slug ? `notes/${slug}` : "notes";

  if (shareImage) {
    if (isRemote(shareImage)) return { url: shareImage, alt: shareImageAlt || title };
    const file = localFile(shareImage);
    if (file) {
      const meta = await sharp(file).metadata();
      const ratio = meta.width / meta.height;
      if (meta.width < 1200 || Math.abs(ratio - 1200 / 630) > 0.08) {
        console.warn(
          `build-blog: ${shareImage} is ${meta.width}x${meta.height}. Share images look best at 1200x630; ` +
            "other shapes get cropped by Facebook, X and LinkedIn."
        );
      }
      return {
        url: absoluteUrl(shareImage),
        width: meta.width,
        height: meta.height,
        type: `image/${meta.format === "jpg" ? "jpeg" : meta.format}`,
        alt: shareImageAlt || title,
      };
    }
    console.warn(
      `build-blog: shareImage ${shareImage} (${slug || "notes index"}) was not found in the repo. ` +
        "Using the generated card instead. Check the file name and that it was uploaded."
    );
  }

  const { png, hash } = await renderShareCard({ title, label, photoPath: image ? localFile(image) : "" });
  const file = `share-${hash}.png`;
  write(`${where}/${file}`, png);
  return {
    url: `${SITE}/${where}/${file}`,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    type: "image/png",
    alt: `${title} | ${AUTHOR}`,
  };
}

const DEFAULT_SHARE = {
  url: `${SITE}${DEFAULT_IMAGE}`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Juan Carlos Pineiro, School Board Trustee-Elect, Morongo Unified School District Area 5",
};

// ---------- page shell ----------

if (!existsSync("public/updates/index.html")) {
  fail("public/ is missing. Run scripts/inject-analytics.mjs first (npm run build does both).");
}

// Header and footer come from an existing page so the nav never drifts out of sync.
const shell = readFileSync("public/updates/index.html", "utf8");
const grab = (re, name) => {
  const match = shell.match(re);
  if (!match) fail(`could not find the ${name} in updates/index.html.`);
  return match[0];
};
const HEADER = grab(/<header class="site-header">[\s\S]*?<\/header>/, "site header");
const FOOTER = grab(/<footer class="site-footer">[\s\S]*?<\/footer>/, "site footer");
if (!HEADER.includes('<a href="/notes/">Board Notes</a>')) fail("the site header has no Board Notes link.");

// Share icons: X and Facebook are lifted from the site footer so they always match it.
const footerIcon = (label) => {
  const match = FOOTER.match(new RegExp(`aria-label="${label}"[^>]*>\\s*(<svg[\\s\\S]*?</svg>)`));
  if (!match) fail(`could not find the "${label}" icon in the site footer.`);
  return match[1];
};
const ICON_X = footerIcon("Juan Carlos on X");
const ICON_FACEBOOK = footerIcon("Juan Carlos on Facebook");
const ICON_EMAIL =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13A1.5 1.5 0 0 1 3.5 4Zm.7 2 7.8 6.1L19.8 6H4.2Zm15.8 2.1-7.4 5.8a1 1 0 0 1-1.2 0L4 8.1v10.4h16V8.1Z"/></svg>';

const FONTS =
  "https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Barlow+Condensed:wght@600;700;800&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap";

function page({ title, description, path, share = DEFAULT_SHARE, type = "website", noindex = false, extraHead = "", bodyClass = "", main }) {
  const url = `${SITE}${path}`;
  const header = HEADER.replaceAll('<a href="/notes/">Board Notes</a>', '<a href="/notes/" aria-current="page">Board Notes</a>');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    ${noindex ? '<meta name="robots" content="noindex" />\n    ' : ""}<link rel="canonical" href="${url}" />
    <link rel="alternate" type="application/rss+xml" title="${esc(SITE_NAME)}" href="/notes/feed.xml" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" href="/favicon-32.png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${esc(SITE_NAME)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:image" content="${esc(share.url)}" />
    ${share.type ? `<meta property="og:image:type" content="${share.type}" />\n    ` : ""}${share.width ? `<meta property="og:image:width" content="${share.width}" />\n    <meta property="og:image:height" content="${share.height}" />\n    ` : ""}<meta property="og:image:alt" content="${esc(share.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(share.url)}" />
    <meta name="twitter:image:alt" content="${esc(share.alt)}" />
    ${extraHead}<link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="${FONTS}" rel="stylesheet" />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body${bodyClass ? ` class="${bodyClass}"` : ""}>
    <a class="skip-link" href="#main">Skip to content</a>

    ${header}

    <main id="main">
${main}
    </main>

    ${FOOTER}

    <script src="/script.js"></script>
    <script>
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    </script>
    ${analyticsTag}
  </body>
</html>
`;
}

function write(path, contents) {
  const file = `public/${path}`;
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  writeFileSync(file, contents);
}

// ---------- components ----------

function card(post, { feature = false } = {}) {
  const meta = [
    post.tags[0] ? `<span>${esc(post.tags[0])}</span>` : "",
    `<time datetime="${post.date}">${post.dateLabel}</time>`,
    post.draft ? "<span>Draft</span>" : "",
  ]
    .filter(Boolean)
    .join("");
  const image = post.image
    ? `<a class="post-card__image" href="${post.url}" tabindex="-1" aria-hidden="true"><img src="${esc(post.image)}" alt="" loading="lazy" decoding="async" /></a>`
    : "";
  return `<li class="post-card${feature ? " post-card--feature" : ""}${post.image ? "" : " post-card--text"}">
              ${image}
              <div class="post-card__body">
                <p class="post-card__meta">${meta}</p>
                <${feature ? "h2" : "h3"}><a href="${post.url}">${esc(post.title)}</a></${feature ? "h2" : "h3"}>
                ${post.description ? `<p class="post-card__desc">${esc(post.description)}</p>` : ""}
                <a class="post-card__link" href="${post.url}">Read more <span aria-hidden="true">&rarr;</span></a>
              </div>
            </li>`;
}

function signupForm(prefix) {
  return `<form class="signup-form" action="/api/subscribe" method="post" novalidate>
              <div class="signup-form__field">
                <label for="${prefix}-first-name">First name <span>(optional)</span></label>
                <input id="${prefix}-first-name" name="first_name" type="text" autocomplete="given-name" maxlength="80" />
              </div>
              <div class="signup-form__field">
                <label for="${prefix}-email">Email</label>
                <input id="${prefix}-email" name="email" type="email" autocomplete="email" inputmode="email" required />
              </div>
              <div class="signup__hp" aria-hidden="true">
                <label for="${prefix}-website">Leave this field empty</label>
                <input id="${prefix}-website" name="website" type="text" tabindex="-1" autocomplete="off" />
              </div>
              <button class="btn btn--primary" type="submit">Count Me In</button>
              <p class="signup-form__status" role="status" aria-live="polite"></p>
              <p class="signup-form__fine">
                You’ll get a confirmation email first. Unsubscribe any time. See the
                <a href="/privacy">Privacy Policy</a>.
              </p>
            </form>`;
}

const SIGNUP_LEDE =
  "This is our community’s work, and you’re part of it. Come along as I serve, see what we’re building together, and help dream up what’s next for our kids.";

// ---------- pages ----------

function blogIndex(posts, share) {
  const list = posts.length
    ? `<section class="blog-list" aria-label="All posts">
        <div class="wrap">
          <ul class="post-grid">
            ${posts.map((post, i) => card(post, { feature: i === 0 })).join("\n            ")}
          </ul>
        </div>
      </section>`
    : `<section class="blog-list" aria-label="All posts">
        <div class="wrap">
          <p class="blog-empty">The first posts are on the way. Sign up below and you’ll get them as soon as they’re out.</p>
        </div>
      </section>`;

  return page({
    title: "Board Notes | Juan Carlos Pineiro · MUSD Area 5",
    description:
      "How it works. What it means. What we can do. School boards and budgets, explained in plain English by Juan Carlos Pineiro, Morongo Unified School District Area 5 Trustee-Elect.",
    path: "/notes/",
    share,
    bodyClass: "notes-page",
    main: `      <section class="blog-hero" aria-labelledby="blog-heading">
        <div class="wrap blog-hero__inner">
          <div class="blog-hero__copy">
            <div class="ribbon ribbon--cream">
              <svg class="ribbon__shape" viewBox="0 0 520 56" preserveAspectRatio="none" aria-hidden="true"><path d="M18 0 H502 L520 28 L502 56 H18 L0 28 Z" fill="currentColor" /></svg>
              <span class="ribbon__label">School Board Trustee-Elect</span>
            </div>
            <h1 id="blog-heading">Board Notes</h1>
            <p class="blog-hero__tagline">How it works. What it means. What we can do.</p>
            <p class="blog-hero__lede">
              School boards and budgets, explained in plain English, and what California news means for Morongo.
            </p>
            <p class="blog-hero__district">Morongo Unified School District &middot; Area 5</p>
            <div class="blog-hero__actions">
              <a class="btn btn--cream" href="/updates/" data-signup-open>Get new posts by email</a>
              <a class="btn btn--on-navy" href="/notes/feed.xml">RSS</a>
            </div>
          </div>
        </div>
      </section>

      ${list}

      <section class="signup" aria-labelledby="signup-heading">
        <div class="wrap narrow signup__inner">
          <p class="eyebrow">Our schools, together</p>
          <h2 id="signup-heading">Come along with us</h2>
          <p class="signup__lede">${SIGNUP_LEDE}</p>
          ${signupForm("blog")}
        </div>
      </section>`,
  });
}

function articlePage(post, others) {
  const url = `${SITE}${post.url}`;
  const shareTitle = encodeURIComponent(post.title);
  const shareUrl = encodeURIComponent(url);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated,
    image: post.share.url,
    mainEntityOfPage: url,
    author: { "@type": "Person", name: AUTHOR, url: SITE },
    publisher: { "@type": "Person", name: AUTHOR },
  };
  const eyebrow = ['<a href="/notes/">Board Notes</a>', post.tags[0] ? esc(post.tags[0]) : ""].filter(Boolean).join(" &middot; ");

  const cover = post.image
    ? `<figure class="post-cover"><img src="${esc(post.image)}" alt="${esc(post.imageAlt)}" decoding="async" /></figure>`
    : "";

  const more = others.length
    ? `
      <section class="post-more" aria-labelledby="more-heading">
        <div class="wrap">
          <div class="section__head">
            <p class="eyebrow">Keep reading</p>
            <h2 id="more-heading">More Board Notes</h2>
          </div>
          <ul class="post-grid">
            ${others.map((p) => card(p)).join("\n            ")}
          </ul>
        </div>
      </section>`
    : "";

  return page({
    title: `${post.title} | Juan Carlos Pineiro`,
    description: post.description,
    path: post.url,
    share: post.share,
    bodyClass: "notes-page",
    type: "article",
    noindex: post.draft,
    extraHead: [
      `<meta property="article:published_time" content="${post.date}" />`,
      `<meta property="article:modified_time" content="${post.updated}" />`,
      `<meta property="article:author" content="${AUTHOR}" />`,
      ...post.tags.map((tag) => `<meta property="article:tag" content="${esc(tag)}" />`),
      `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`,
    ]
      .map((line) => `${line}\n    `)
      .join(""),
    main: `      <div class="wrap post-layout">
        <article class="post">
          <header class="post-header">
            <p class="eyebrow">${eyebrow}</p>
            <h1>${esc(post.title)}</h1>
            <p class="post-meta">
              By ${AUTHOR} &middot; <time datetime="${post.date}">${post.dateLabel}</time> &middot; ${post.minutes} min read${post.draft ? " &middot; Draft preview" : ""}
            </p>
            ${cover}
          </header>
          <div class="post-body">
${post.html}
          </div>
        </article>

        <aside class="post-sidebar" aria-label="Newsletter signup">
          <div class="post-signup">
            <p class="eyebrow">Our schools, together</p>
            <h2>Come along with us</h2>
            <p class="post-signup__lede">${SIGNUP_LEDE}</p>
            ${signupForm("post")}
          </div>
          <p class="post-share">
            <span>Share</span>
            <a href="https://twitter.com/intent/tweet?text=${shareTitle}&amp;url=${shareUrl}" target="_blank" rel="noopener noreferrer" aria-label="Share on X">${ICON_X}</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">${ICON_FACEBOOK}</a>
            <a href="mailto:?subject=${shareTitle}&amp;body=${shareUrl}" aria-label="Share by email">${ICON_EMAIL}</a>
          </p>
        </aside>
      </div>
${more}`,
  });
}

function homeBlock(posts) {
  if (!posts.length) return "";
  return `<section class="section section--blog" id="notes" aria-labelledby="blog-heading">
        <div class="wrap">
          <div class="section__head section__head--row">
            <div>
              <p class="eyebrow">From Board Notes</p>
              <h2 id="blog-heading">Latest Posts</h2>
            </div>
            <a class="post-card__link" href="/notes/">All posts <span aria-hidden="true">&rarr;</span></a>
          </div>
          <ul class="post-grid post-grid--home">
            ${posts.map((p) => card(p)).join("\n            ")}
          </ul>
        </div>
      </section>`;
}

function feed(posts) {
  const absolutize = (html) => html.replace(/(src|href)="\//g, `$1="${SITE}/`);
  const items = posts
    .slice(0, 20)
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}${p.url}</link>
      <guid isPermaLink="true">${SITE}${p.url}</guid>
      <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
      <content:encoded><![CDATA[${absolutize(p.html).replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${esc(SITE_NAME)}</title>
    <link>${SITE}/notes/</link>
    <atom:link href="${SITE}/notes/feed.xml" rel="self" type="application/rss+xml" />
    <description>How it works. What it means. What we can do. School boards and budgets, explained in plain English by Juan Carlos Pineiro, Morongo Unified School District Area 5 Trustee-Elect.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
}

// ---------- build ----------

const posts = loadPosts();

for (const post of posts) post.share = await shareFor(post, "School Board Trustee-Elect");
const indexShare = await shareFor({ title: "Board Notes", label: "Juan Carlos Pineiro" }, "Juan Carlos Pineiro");

write("notes/index.html", blogIndex(posts, indexShare));
for (const post of posts) {
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, MORE_COUNT);
  write(`notes/${post.slug}/index.html`, articlePage(post, others));
}
write("notes/feed.xml", feed(posts.filter((p) => !p.draft)));

const marker = /<!-- blog:latest -->[\s\S]*?<!-- \/blog:latest -->/;
const home = readFileSync("public/index.html", "utf8");
if (!marker.test(home)) fail("index.html is missing the <!-- blog:latest --> markers.");
writeFileSync(
  "public/index.html",
  home.replace(marker, () => `<!-- blog:latest -->\n      ${homeBlock(posts.slice(0, HOME_COUNT))}\n      <!-- /blog:latest -->`)
);

console.log(
  `Board Notes: ${posts.length} post${posts.length === 1 ? "" : "s"}${INCLUDE_DRAFTS ? " (drafts included)" : ""}`
);
