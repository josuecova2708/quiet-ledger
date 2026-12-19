// Generates the social share images and apple icon as static PNGs in src/app/.
// Run once after changing the design: `npm run og`. Needs network access (Google Fonts).
import { writeFile, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const APP = fileURLToPath(new URL("../src/app/", import.meta.url));

const C = {
  ink: "#0A0A0B",
  fg: "#EDEBE6",
  muted: "#A8A59E",
  accent: "#F2B544",
};

async function googleFont(family, weight) {
  // Without a browser User-Agent, Google Fonts serves TTF, which satori can read.
  const css = await (
    await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`)
  ).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
  if (!url) throw new Error(`No TTF found for ${family} ${weight}`);
  return { name: family, weight, style: "normal", data: await (await fetch(url)).arrayBuffer() };
}

// Minimal element factory, so this script needs no JSX build step.
const h = (type, props = {}, ...children) => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

const logo = (size) =>
  h(
    "svg",
    { width: size, height: size, viewBox: "0 0 30 30" },
    h("rect", { x: 1, y: 1, width: 28, height: 28, fill: "none", stroke: C.fg, strokeWidth: 2 }),
    h("rect", { x: 7, y: 7, width: 6, height: 6, fill: C.fg }),
    h("rect", { x: 17, y: 7, width: 6, height: 6, fill: C.fg }),
    h("rect", { x: 7, y: 17, width: 6, height: 6, fill: C.fg }),
    h("rect", { x: 17, y: 17, width: 6, height: 6, fill: C.accent }),
  );

// Background art (right side) from public/media/og-base.webp. Satori cannot decode WebP, so convert to PNG.
const basePng = await sharp(fileURLToPath(new URL("../public/media/og-base.webp", import.meta.url)))
  .resize(1200, 630)
  .png()
  .toBuffer();
const baseSrc = `data:image/png;base64,${basePng.toString("base64")}`;

// The art occupies x >= ~760, so the text column stays within the left 680px.
const og = h(
  "div",
  { style: { width: "100%", height: "100%", display: "flex", position: "relative", background: C.ink, color: C.fg } },
  h("img", { src: baseSrc, width: 1200, height: 630, style: { position: "absolute", left: 0, top: 0 } }),
  h(
    "div",
    {
      style: {
        position: "absolute", left: 72, top: 64, bottom: 64, width: 640,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
      },
    },
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 16 } },
      logo(40),
      h("div", { style: { fontFamily: "Silkscreen", fontSize: 24, letterSpacing: 1 } }, "QUIET LEDGER"),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column" } },
      h("div", { style: { fontFamily: "Inter Tight", fontWeight: 800, fontSize: 120, lineHeight: 0.92, letterSpacing: -3 } }, "Crypto,"),
      h("div", { style: { fontFamily: "Silkscreen", fontSize: 76, lineHeight: 1, marginTop: 14 } }, "WITHOUT"),
      h("div", { style: { fontFamily: "Silkscreen", fontSize: 76, lineHeight: 1 } }, "THE HYPE."),
    ),
    h(
      "div",
      { style: { display: "flex", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 2, color: C.muted } },
      "■ FREE EMAIL COURSE · 5 DAYS · 10 MIN A DAY",
    ),
  ),
);

const fonts = await Promise.all([
  googleFont("Inter Tight", 800),
  googleFont("JetBrains Mono", 400),
  googleFont("Silkscreen", 400),
]);

const render = async (el, width, height) =>
  Buffer.from(await new ImageResponse(el, { width, height, fonts }).arrayBuffer());

await writeFile(`${APP}opengraph-image.png`, await render(og, 1200, 630));
await copyFile(`${APP}opengraph-image.png`, `${APP}twitter-image.png`);

const apple = h(
  "div",
  { style: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: C.ink } },
  logo(120),
);
await writeFile(`${APP}apple-icon.png`, await render(apple, 180, 180));

console.log("Wrote opengraph-image.png, twitter-image.png, apple-icon.png to src/app/");
