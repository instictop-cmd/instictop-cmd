import { measure, pathData } from "./fonts.mjs";

export const LIGHT = {
  paper: "#e6d9ba",
  mat: "#f4ecd4",
  tag: "#fffaf0",
  ink: "#26221a",
  muted: "#5d5544",
  faint: "#6f6450",
  accent: "#a62b12",
  hairline: "#c9b891",
  hairlineSoft: "#dccfab",
  card: "#0b100c",
  cardLine: "#3a4a3e",
  cardText: "#8fc7a8",
  pipBody: "#a9ecc6",
  pipEdge: "#4fbf90",
  pipScreen: "#0b100c",
  pipEye: "#8cffc0",
  pipLamp: "#e0a35a",
};

export const DARK = {
  paper: "#101211",
  mat: "#171b17",
  tag: "#232a23",
  ink: "#efe8d8",
  muted: "#b3a991",
  faint: "#a2987f",
  accent: "#e86a41",
  hairline: "#30362f",
  hairlineSoft: "#232823",
  card: "#070a08",
  cardLine: "#33463a",
  cardText: "#8fc7a8",
  pipBody: "#a9ecc6",
  pipEdge: "#4fbf90",
  pipScreen: "#070a08",
  pipEye: "#8cffc0",
  pipLamp: "#e0a35a",
};

export const NARROW = {
  paper: "var(--paper)",
  mat: "var(--mat)",
  tag: "var(--tag)",
  ink: "var(--ink)",
  muted: "var(--muted)",
  faint: "var(--faint)",
  accent: "var(--accent)",
  hairline: "var(--hairline)",
  hairlineSoft: "var(--hairline-soft)",
  card: "var(--card)",
  cardLine: "var(--card-line)",
  cardText: "var(--card-text)",
  pipBody: "#a9ecc6",
  pipEdge: "#4fbf90",
  pipScreen: "#0b100c",
  pipEye: "#8cffc0",
  pipLamp: "#e0a35a",
};

const CSS = `
@keyframes breathe{0%,100%{opacity:1}50%{opacity:.48}}
.breathe{animation:breathe 5.6s ease-in-out infinite}
@keyframes lamp{0%,86%,100%{opacity:1}90%,94%{opacity:.16}}
.pip-lamp{animation:lamp 4.8s steps(1,end) infinite}
@keyframes blink{0%,93%,100%{opacity:1}94.5%,96%{opacity:0}}
.pip-eye{animation:blink 6.8s steps(1,end) infinite}
@keyframes chest{0%,100%{opacity:1}50%{opacity:.42}}
.pip-chest{animation:chest 3.6s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-0.38px)}}
.pip-bob{animation:bob 3.2s ease-in-out -1.2s infinite}
@keyframes travel{to{stroke-dashoffset:-112}}
.travel{stroke-dasharray:12 100;animation:travel 5.5s linear -1.8s infinite}
@keyframes tick{0%,100%{opacity:.22}50%{opacity:1}}
.tick{animation:tick 2.6s ease-in-out infinite}
.tick2{animation-delay:-.85s}
.tick3{animation-delay:-1.7s}
@keyframes caret{0%,55%{opacity:1}56%,100%{opacity:0}}
.caret{animation:caret 1.4s steps(1,end) infinite}
@keyframes convL{0%,20%{transform:translateX(-36px);opacity:1}44%,80%{transform:translateX(-12px);opacity:.5}100%{transform:translateX(-36px);opacity:1}}
@keyframes convR{0%,20%{transform:translateX(-34px);opacity:1}44%,80%{transform:translateX(-8px);opacity:.5}100%{transform:translateX(-34px);opacity:1}}
.conv-l{animation:convL 6s ease-in-out -2s infinite}
.conv-r{animation:convR 6s ease-in-out -2s infinite}
@keyframes stampin{0%,78%{opacity:1;transform:scale(1)}83%{opacity:0;transform:scale(1.18)}88%{opacity:1;transform:scale(.98)}92%,100%{opacity:1;transform:scale(1)}}
.stamp-in{animation:stampin 12s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pinpulse{0%,100%{opacity:1}50%{opacity:.45}}
.pin-pulse{animation:pinpulse 3.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.breathe,.pip-lamp,.pip-eye,.pip-chest,.pip-bob,.travel,.tick,.caret,.conv-l,.conv-r,.stamp-in,.pin-pulse{animation:none!important}}
`;

function rootVars() {
  return `
:root{
--paper:${LIGHT.paper};--mat:${LIGHT.mat};--tag:${LIGHT.tag};--ink:${LIGHT.ink};--muted:${LIGHT.muted};
--faint:${LIGHT.faint};--accent:${LIGHT.accent};--hairline:${LIGHT.hairline};
--hairline-soft:${LIGHT.hairlineSoft};--card:${LIGHT.card};--card-line:${LIGHT.cardLine};
--card-text:${LIGHT.cardText};
}
@media (prefers-color-scheme:dark){
:root{
--paper:${DARK.paper};--mat:${DARK.mat};--tag:${DARK.tag};--ink:${DARK.ink};--muted:${DARK.muted};
--faint:${DARK.faint};--accent:${DARK.accent};--hairline:${DARK.hairline};
--hairline-soft:${DARK.hairlineSoft};--card:${DARK.card};--card-line:${DARK.cardLine};
--card-text:${DARK.cardText};
}
}
`;
}

export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function rect(x, y, w, h, fill, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
}

export function line(x1, y1, x2, y2, stroke, extra = "") {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"${extra ? ` ${extra}` : ""}/>`;
}

export function circle(cx, cy, r, fill, extra = "") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra}/>`;
}

export function text(font, value, x, y, size, fill, opts = {}) {
  const { tracking = 0, anchor = "start", extra = "" } = opts;
  const width = measure(font, value, size, tracking);
  const start = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
  const d = pathData(font, value, start, y, size, tracking);
  return `<path d="${d}" fill="${fill}"${extra}/>`;
}

export function textBlock(font, lines, x, y, size, fill, leading, opts = {}) {
  return lines
    .map((ln, i) => text(font, ln, x, y + i * leading, size, fill, opts))
    .join("");
}

export function rule(x1, y, x2, color, extra = 'stroke-width="1"') {
  return line(x1, y, x2, y, color, `${extra} vector-effect="non-scaling-stroke"`);
}

export function arrow(x, y, color, size = 12) {
  const s = size;
  return `<path d="M${x} ${y} L${x + s} ${y - s} M${x + s - 3.5} ${y - s} L${x + s} ${y - s} L${x + s} ${y - s + 3.5}" fill="none" stroke="${color}" stroke-width="1.25" stroke-linecap="square"/>`;
}

export function smallLabel(font, value, x, y, theme, opts = {}) {
  const size = opts.size ?? 9;
  return text(font, value, x, y, size, opts.fill ?? theme.faint, {
    tracking: size * (opts.tracking ?? 0.145),
    anchor: opts.anchor ?? "start",
  });
}

export function sectionLabel(font, no, title, w, y, theme, right, narrow = false) {
  const m = narrow ? 40 : 64;
  const rightX = w - m;
  const noSize = narrow ? 16.5 : 12.5;
  const titleSize = narrow ? 16.5 : 12.5;
  const rightSize = narrow ? 14.5 : 12.5;
  const gap = narrow ? 18 : 15;
  const noWidth = measure(font, no, noSize, noSize * 0.145);
  let x = m;
  let out = text(font, no, x, y, noSize, theme.accent, {
    tracking: noSize * 0.145,
  });
  x += noWidth + gap;
  out += text(font, "/", x, y, titleSize, theme.faint, {
    tracking: titleSize * 0.145,
  });
  x += measure(font, "/", titleSize) + gap;
  const titleWidth = measure(font, title, titleSize, titleSize * 0.145);
  out += text(font, title, x, y, titleSize, theme.ink, {
    tracking: titleSize * 0.145,
  });
  const lineStart = x + titleWidth + (narrow ? 24 : 22);
  const lineEnd = right
    ? rightX - measure(font, right, rightSize, rightSize * 0.145) - (narrow ? 24 : 22)
    : rightX;
  if (lineEnd > lineStart) {
    out += rule(lineStart, y - (narrow ? 4 : 3), Math.max(lineStart, lineEnd), theme.hairline);
  }
  if (right) {
    out += text(font, right, rightX, y, rightSize, theme.faint, {
      tracking: rightSize * 0.145,
      anchor: "end",
    });
  }
  return out;
}

export function paper(w, h, theme) {
  const dots =
    `<pattern id="grain" width="19" height="19" patternUnits="userSpaceOnUse">` +
    `<circle cx="1.2" cy="1.2" r=".55" fill="${theme.ink}" opacity=".045"/>` +
    `<circle cx="10.7" cy="12.1" r=".42" fill="${theme.ink}" opacity=".03"/>` +
    `</pattern>`;
  return {
    defs: dots,
    body: `<rect width="${w}" height="${h}" fill="${theme.paper}"/><rect width="${w}" height="${h}" fill="url(#grain)"/>`,
  };
}

export function svgDoc({ w, h, title, desc, body, theme, narrow = false, defs = "", style = "" }) {
  const bg = paper(w, h, theme);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(desc || title)}"><title>${esc(title)}</title><desc>${esc(desc || title)}</desc><style>${narrow ? rootVars() : ""}${CSS}${style}</style><defs>${bg.defs}${defs}</defs>${bg.body}${body}</svg>`;
}

export function pip(x, y, size, theme) {
  const s = size / 16;
  const r = (rx, ry, rw, rh, fill, extra = "") =>
    `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${fill}"${extra}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" shape-rendering="crispEdges"><g class="pip-bob">
${r(7, 0, 2, 1, theme.pipLamp, ' class="pip-lamp"')}
${r(8, 1, 1, 2, theme.pipEdge)}
${r(2, 4, 1, 4, theme.pipEdge)}
${r(13, 4, 1, 4, theme.pipEdge)}
${r(3, 3, 10, 8, theme.pipBody)}
${r(3, 9, 10, 1, theme.pipEdge)}
${r(4, 4, 8, 5, theme.pipScreen)}
${r(5, 5, 2, 2, theme.pipEye, ' class="pip-eye"')}
${r(9, 5, 2, 2, theme.pipEye, ' class="pip-eye"')}
${r(7, 8, 2, 1, theme.pipEdge)}
${r(4, 11, 8, 3, theme.pipBody)}
${r(4, 13, 8, 1, theme.pipEdge)}
${r(7, 12, 2, 1, theme.pipLamp, ' class="pip-chest"')}
${r(4, 14, 2, 1, theme.pipEdge)}
${r(10, 14, 2, 1, theme.pipEdge)}
</g></g>`;
}
