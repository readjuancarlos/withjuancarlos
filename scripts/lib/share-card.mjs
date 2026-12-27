// Branded 1200x630 share card (what Facebook, X, LinkedIn, iMessage, Slack, etc. show when a link
// is pasted). Navy panel with the post title on the left, a photo on the right.
//
// The photo is the post's cover image when it has a local one, otherwise Juan Carlos's portrait.
// Built with satori (layout -> SVG) and resvg (SVG -> PNG); sharp resizes the photos first.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import sharp from "sharp";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

// Bump when the design changes so every card gets a new URL (social networks cache by URL).
const DESIGN_VERSION = 1;

const NAVY = "#102e52";
const NAVY_DEEP = "#0a1f3a";
const CREAM = "#f9f1e3";
const PORTRAIT = "images/juan-carlos.png";
const PHOTO_WIDTH = 440;

const font = (pkg, file) => readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`);
const FONTS = [
  { name: "Oswald", data: font("oswald", "oswald-latin-700-normal.woff"), weight: 700, style: "normal" },
  {
    name: "Barlow Condensed",
    data: font("barlow-condensed", "barlow-condensed-latin-700-normal.woff"),
    weight: 700,
    style: "normal",
  },
];

// A tiny element builder, because satori takes plain objects instead of JSX.
const el = (type, style, children, props = {}) => ({ type, props: { style, children, ...props } });

function titleSize(title) {
  const length = title.length;
  if (length <= 28) return 92;
  if (length <= 48) return 78;
  if (length <= 72) return 66;
  if (length <= 100) return 56;
  return 48;
}

async function photoFor(photoPath) {
  if (photoPath && existsSync(photoPath)) {
    const buffer = await sharp(photoPath)
      .resize(PHOTO_WIDTH * 2, CARD_HEIGHT * 2, { fit: "cover", position: sharp.strategy.attention })
      .jpeg({ quality: 86 })
      .toBuffer();
    return { buffer, mime: "image/jpeg", cover: true };
  }
  const buffer = await sharp(PORTRAIT).resize({ width: 920 }).png().toBuffer();
  return { buffer, mime: "image/png", cover: false };
}

/** Returns { png: Buffer, hash: string }. `photoPath` is a local file path or empty. */
export async function renderShareCard({ title: fullTitle, label = "School Board Member", photoPath = "" }) {
  // Keep very long titles inside the card.
  const title = fullTitle.length > 110 ? `${fullTitle.slice(0, 109).replace(/\s+\S*$/, "")}…` : fullTitle;
  const photo = await photoFor(photoPath);
  const src = `data:${photo.mime};base64,${photo.buffer.toString("base64")}`;

  const hash = createHash("sha256")
    .update(JSON.stringify([DESIGN_VERSION, title, label]))
    .update(photo.buffer)
    .digest("hex")
    .slice(0, 10);

  const tree = el(
    "div",
    {
      display: "flex",
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      position: "relative",
      backgroundColor: NAVY,
      backgroundImage: `radial-gradient(circle at 12% 18%, rgba(255,255,255,0.10), rgba(255,255,255,0) 45%), radial-gradient(circle at 70% 95%, rgba(255,255,255,0.06), rgba(255,255,255,0) 40%)`,
      fontFamily: "Oswald",
    },
    [
      // Left: label, title, URL
      el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: CARD_WIDTH - PHOTO_WIDTH,
          height: CARD_HEIGHT,
          padding: "60px 56px 52px 72px",
          boxSizing: "border-box",
        },
        [
          el(
            "div",
            { display: "flex" },
            el(
              "div",
              {
                display: "flex",
                padding: "10px 24px",
                backgroundColor: CREAM,
                color: NAVY,
                fontFamily: "Barlow Condensed",
                fontSize: 26,
                letterSpacing: 4,
                textTransform: "uppercase",
              },
              label
            )
          ),
          el(
            "div",
            {
              display: "flex",
              color: CREAM,
              fontSize: titleSize(title),
              lineHeight: 1.04,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              lineClamp: 4,
            },
            title
          ),
          el(
            "div",
            {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              color: "rgba(249,241,227,0.72)",
              fontFamily: "Barlow Condensed",
              fontSize: 26,
              letterSpacing: 3,
              textTransform: "uppercase",
            },
            [el("div", { display: "flex" }, "withjuancarlos.com"), el("div", { display: "flex" }, "MUSD · Area 5")]
          ),
        ]
      ),
      // Right: photo
      el(
        "div",
        {
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          width: PHOTO_WIDTH,
          height: CARD_HEIGHT,
          backgroundColor: photo.cover ? NAVY_DEEP : CREAM,
        },
        el("img", photo.cover ? {} : { marginBottom: 0 }, undefined, {
          src,
          width: photo.cover ? PHOTO_WIDTH : 460,
          height: photo.cover ? CARD_HEIGHT : 466,
        })
      ),
    ]
  );

  const svg = await satori(tree, { width: CARD_WIDTH, height: CARD_HEIGHT, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: CARD_WIDTH } }).render().asPng();
  return { png, hash };
}

// ---------- site-wide default card ----------
// Same look as the original campaign cover image: cream background, portrait on the left, name,
// ribbon and slogan on the right. Used for the homepage and every page that is not a blog post.
// Generated by scripts/build-default-share.mjs (npm run share:default).

const INK = "#050505";

const ribbonSvg = (width, height, fill) => {
  const notch = 18;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<path d="M${notch} 0 H${width - notch} L${width} ${height / 2} L${width - notch} ${height} H${notch} L0 ${height / 2} Z" fill="${fill}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

/** `ribbon` and `slogan` are arrays of lines. Returns a PNG Buffer. */
export async function renderDefaultCard({ ribbon, slogan }) {
  const portrait = await sharp(PORTRAIT).resize({ width: 1100 }).png().toBuffer();
  const portraitSrc = `data:image/png;base64,${portrait.toString("base64")}`;
  const ribbonW = 540;
  const ribbonH = 34 + ribbon.length * 46;

  const line = (text, style) => el("div", { display: "flex", ...style }, text);

  const tree = el(
    "div",
    { display: "flex", width: CARD_WIDTH, height: CARD_HEIGHT, backgroundColor: CREAM, fontFamily: "Oswald" },
    [
      // Portrait, bottom-left
      el(
        "div",
        { display: "flex", alignItems: "flex-end", width: 600, height: CARD_HEIGHT },
        el("img", { marginLeft: 0 }, undefined, { src: portraitSrc, width: 580, height: 588 })
      ),
      // Name, ribbon, slogan
      el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: CARD_WIDTH - 600,
          height: CARD_HEIGHT,
          paddingLeft: 30,
          paddingRight: 30,
          boxSizing: "border-box",
          color: INK,
        },
        [
          el("div", { display: "flex", flexDirection: "column", alignItems: "center", fontSize: 72, lineHeight: 0.98, textTransform: "uppercase", whiteSpace: "nowrap" }, [
            line("Juan Carlos"),
            line("Pineiro"),
          ]),
          el(
            "div",
            { display: "flex", position: "relative", width: ribbonW, height: ribbonH, marginTop: 24, marginBottom: 24 },
            [
              el("img", { position: "absolute", left: 0, top: 0 }, undefined, {
                src: ribbonSvg(ribbonW, ribbonH, NAVY),
                width: ribbonW,
                height: ribbonH,
              }),
              el(
                "div",
                {
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: ribbonW,
                  height: ribbonH,
                  color: CREAM,
                  fontFamily: "Barlow Condensed",
                  fontSize: 40,
                  lineHeight: 1.12,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                },
                ribbon.map((text) => line(text))
              ),
            ]
          ),
          el(
            "div",
            { display: "flex", flexDirection: "column", alignItems: "center", fontSize: 72, lineHeight: 1, textTransform: "uppercase", whiteSpace: "nowrap" },
            slogan.map((text) => line(text))
          ),
        ]
      ),
    ]
  );

  const svg = await satori(tree, { width: CARD_WIDTH, height: CARD_HEIGHT, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: "width", value: CARD_WIDTH } }).render().asPng();
}
