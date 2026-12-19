// Generates the social share images and apple icon as static PNGs in src/app/.
// Run once after changing the design: `npm run og`. Needs network access (Google Fonts).
import { writeFile, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const APP = fileURLToPath(new URL("../src/app/", import.meta.url));

const C = {
  ink: "#0A0A0B",
  fg: "#EDEBE6",
  muted: "#A8A59E",
  line3: "#3A3936",
  field: "#121213",
  art: "#1E1E20",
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

const bars = [
  [40, 300, 120], [88, 260, 160], [136, 320, 100], [184, 220, 200],
  [232, 280, 140], [280, 180, 240], [328, 240, 180],
];

const art = h(
  "div",
  { style: { display: "flex", width: 360, height: 450, border: `1px solid ${C.line3}`, background: C.field } },
  h(
    "svg",
    { width: 360, height: 450, viewBox: "0 0 400 500" },
    ...bars.map(([x, y, height]) => h("rect", { x, y, width: 28, height, fill: C.art })),
    h("polyline", {
      points: "54,300 102,260 150,320 198,220 246,280 294,180 342,240",
      fill: "none",
      stroke: C.line3,
      strokeWidth: 2,
    }),
  ),
);

const og = h(
  "div",
  {
    style: {
      width: "100%", height: "100%", display: "flex", background: C.ink, color: C.fg,
      padding: "64px 72px", justifyContent: "space-between", alignItems: "center",
    },
  },
  h(
    "div",
    { style: { display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" } },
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
      { style: { fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 2, color: C.muted } },
      "■ FREE EMAIL COURSE · 5 DAYS · 10 MIN A DAY",
    ),
  ),
  art,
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
