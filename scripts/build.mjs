// The containment log: renders the GitHub profile as a basement-lab case file.
// Every section is drawn three times (wide light, wide dark, narrow) as SVG with
// the text converted to outlines, because GitHub strips CSS/JS from READMEs —
// motion lives in SVG keyframes only. Run `npm run build` while designing;
// run `npm run pin` after committing assets so the README points at that commit.
import { execSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import profile from "../data/profile.mjs";
import { fonts, measure, wrap } from "./lib/fonts.mjs";
import {
  DARK,
  LIGHT,
  NARROW,
  arrow,
  circle,
  esc,
  line,
  pip,
  rect,
  rule,
  svgDoc,
  text,
  textBlock,
} from "./lib/svg.mjs";

const root = new URL("../", import.meta.url);
const rootPath = fileURLToPath(root);
const assetsDir = new URL("assets/", root);
const previewDir = new URL("preview/", root);
const pin = process.argv.includes("--pin");

const avatarBytes = await readFile(new URL("assets/avatar/avatar.jpg", root));
const avatarHref = `data:image/jpeg;base64,${avatarBytes.toString("base64")}`;

const WIDE = 900;
const NARROW_W = 600;
const CARD_ACCENT = "#e07a4e"; // rust that stays legible on the near-black cards
const DOC_INK = "#26221a"; // fixed doc-page colours (must work on cream in both themes)
const DOC_ACCENT = "#a62b12";
const SERIF = fonts.serif;
const SERIF_MEDIUM = fonts.serifMedium;
const SERIF_ITALIC = fonts.serifItalic;
const MONO = fonts.mono;
const SANS = fonts.sans;
const SANS_MEDIUM = fonts.sansMedium;

const generated = new Map();
function add(name, svg) {
  generated.set(name, svg);
}
function variants(name, render) {
  add(`${name}-light`, render({ narrow: false, theme: LIGHT }));
  add(`${name}-dark`, render({ narrow: false, theme: DARK }));
  add(`${name}-narrow`, render({ narrow: true, theme: NARROW }));
}

function sheet(x, y, w, h, theme) {
  return rect(x, y, w, h, theme.mat, ` stroke="${theme.hairline}"`);
}

function head(x, rightX, y, no, title, theme, opts = {}) {
  const size = opts.size ?? 12.5;
  const tr = size * 0.145;
  let out = text(SANS_MEDIUM, no, x, y, size, theme.accent, { tracking: tr });
  let cx = x + measure(SANS_MEDIUM, no, size, tr) + 14;
  out += text(SANS_MEDIUM, "/", cx, y, size, theme.faint, { tracking: tr });
  cx += measure(SANS_MEDIUM, "/", size) + 14;
  const tw = measure(SANS_MEDIUM, title, size, tr);
  out += text(SANS_MEDIUM, title, cx, y, size, theme.ink, { tracking: tr });
  const right = opts.right ?? "";
  const ls = cx + tw + 22;
  const rw = right ? measure(SANS, right, size - 1, (size - 1) * 0.145) : 0;
  const le = right ? rightX - rw - 22 : rightX;
  if (le > ls) out += rule(ls, y - 4, le, theme.hairline);
  if (right) {
    out += text(SANS, right, rightX, y, size - 1, theme.faint, {
      tracking: (size - 1) * 0.145,
      anchor: "end",
    });
  }
  return out;
}

function stampWidth(str, size) {
  return Math.round(measure(SANS_MEDIUM, str, size, size * 0.12)) + 48;
}

function burstEnds(x, y, w, h, theme) {
  const cy = y + h / 2;
  let out = "";
  for (const [x1, x2] of [[x - 4, x - 48], [x + w + 4, x + w + 48]]) {
    for (const dy of [-26, -13, 0, 13, 26]) {
      out += line(x1, cy + dy * 0.35, x2, cy + dy, theme.accent, 'stroke-width="2" opacity=".35" stroke-linecap="round"');
    }
  }
  return out;
}

function asciiCat(x, y, size, theme) {
  const lines = [" /\\_/\\ ", "( o.o )", " > ^ < "];
  return lines
    .map((ln, i) => text(MONO, ln, x, y + i * size * 1.45, size, theme.muted, { anchor: "end" }))
    .join("");
}

function stamp(str, x, y, theme, size = 20, rot = -5) {
  const tr = size * 0.12;
  const w = stampWidth(str, size);
  const h = size + 30;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `<g transform="rotate(${rot} ${cx} ${cy})"><g class="stamp-in">${rect(x, y, w, h, "none", ` stroke="${theme.accent}" stroke-width="2.5"`)}${rect(x + 5, y + 5, w - 10, h - 10, "none", ` stroke="${theme.accent}" stroke-width="1" opacity=".55"`)}${text(SANS_MEDIUM, str, x + 24, y + h / 2 + size * 0.36, size, theme.accent, { tracking: tr })}</g></g>`;
}

function stringPulse(d, theme, width = 2.5) {
  return `<path d="${d}" fill="none" stroke="${theme.accent}" stroke-width="1.4" opacity=".38"/><path class="travel" pathLength="100" d="${d}" fill="none" stroke="${theme.accent}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function sparkle(x, y, s, theme, delay = "") {
  const style = delay ? ` style="animation-delay:${delay}"` : "";
  return `<path d="M${x} ${y - s} L${x + s * 0.22} ${y - s * 0.22} L${x + s} ${y} L${x + s * 0.22} ${y + s * 0.22} L${x} ${y + s} L${x - s * 0.22} ${y + s * 0.22} L${x - s} ${y} L${x - s * 0.22} ${y - s * 0.22} Z" fill="${theme.accent}" class="pin-pulse"${style}/>`;
}

function mugshot({ x, y, size, theme, narrow }) {
  const placardText = narrow ? "SHUBHAM A." : "SHUBHAM A. — BASEMENT DEPT.";
  const placardSize = narrow ? 15 : 11.5;
  const pw = Math.round(size * (narrow ? 0.94 : 0.96));
  const ph = narrow ? 38 : 38;
  const px = Math.round(x + (size - pw) / 2);
  const py = Math.round(y + size - ph / 2);
  const pcx = px + pw / 2;
  const pcy = py + ph / 2;
  const tcx = x + size / 2;
  const tcy = y + size / 2;
  let out = "";
  // manga screentone sheet peeking out from behind the photo
  out += `<g transform="rotate(-3 ${tcx} ${tcy})"><rect x="${x - 14}" y="${y - 14}" width="${size + 28}" height="${size + 28}" fill="url(#tone)" stroke="${theme.hairline}"/></g>`;
  out += rect(x - 6, y - 6, size + 12, size + 12, theme.tag, ` stroke="${theme.hairline}"`);
  out += `<image href="${avatarHref}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Shubham Agrawal — manga portrait of the operator"/>`;
  // height-chart ticks inside the right edge
  const tx = x + size - 16;
  out += line(tx, y + 16, tx, y + size - 16, theme.ink, 'stroke-width="1.5" opacity=".5"');
  for (const f of [0.18, 0.38, 0.58, 0.78]) {
    const ty = Math.round(y + 16 + f * (size - 32));
    out += line(tx, ty, tx + 9, ty, theme.ink, 'stroke-width="1.5" opacity=".5"');
  }
  out += rect(x, y, size, size, "none", ` stroke="${theme.hairline}"`);
  out += circle(x + 9, y + 9, 4.5, theme.accent, ' class="pin-pulse"');
  out += `<g transform="rotate(-2 ${pcx} ${pcy})">${rect(px, py, pw, ph, theme.tag, ` stroke="${theme.hairline}"`)}${text(SANS_MEDIUM, placardText, pcx, py + ph / 2 + placardSize * 0.36, placardSize, theme.ink, { tracking: placardSize * 0.1, anchor: "middle" })}</g>`;
  return out;
}

function hero({ narrow, theme }) {
  const w = narrow ? NARROW_W : WIDE;
  const h = narrow ? 560 : 470;
  const sx = narrow ? 40 : 64;
  const sy = 56;
  const sw = w - sx * 2;
  const sh = h - sy - 26;
  const cx = narrow ? 56 : 84;
  const rightX = sx + sw - (narrow ? 16 : 20);
  let out = "";

  // folder tab
  const tabW = narrow ? 300 : 340;
  out += rect(sx, 20, tabW, 44, theme.mat, ` rx="10" stroke="${theme.hairline}"`);
  out += text(SANS_MEDIUM, "FILE Nº 001 — THE OPERATOR", sx + 20, 48, narrow ? 15 : 12.5, theme.ink, {
    tracking: (narrow ? 15 : 12.5) * 0.145,
  });
  out += sheet(sx, sy, sw, sh, theme);

  // top row inside the sheet
  const topY = narrow ? 104 : 88;
  out += text(SANS_MEDIUM, "DEPT. OF SMALL MACHINES", cx, topY, narrow ? 16 : 12, theme.ink, {
    tracking: (narrow ? 16 : 12) * 0.145,
  });
  if (!narrow) {
    out += text(SANS, "EST. 2026", rightX, topY - 14, 11.5, theme.faint, {
      tracking: 11.5 * 0.145,
      anchor: "end",
    });
  }

  // mugshot + red string (string drawn before text so it passes behind nothing critical)
  const mug = narrow
    ? { x: 386, y: 92, size: 174 }
    : { x: 596, y: 104, size: 236 };
  const stringD = narrow
    ? "M395 101 C300 62 170 58 76 66"
    : "M606 114 C460 64 240 60 92 64";
  out += stringPulse(stringD, theme, 2);
  out += mugshot({ ...mug, theme, narrow });

  // name
  const nameSize = narrow ? 72 : 78;
  const nameA = narrow ? 194 : 198;
  const nameB = narrow ? 268 : 276;
  out += text(SERIF_MEDIUM, "Shubham", cx, nameA, nameSize, theme.ink);
  out += text(SERIF_MEDIUM, "Agrawal", cx, nameB, nameSize, theme.ink);
  const nameW = measure(SERIF_MEDIUM, "Agrawal", nameSize);
  out += text(SERIF_MEDIUM, ".", cx + nameW + 2, nameB, nameSize, theme.accent);
  out += circle(narrow ? 76 : 92, narrow ? 66 : 64, 4, theme.accent, ' class="pin-pulse"');
  out += sparkle(narrow ? 574 : 856, narrow ? 84 : 86, narrow ? 8 : 9, theme, "-0.9s");
  out += sparkle(narrow ? 362 : 556, narrow ? 118 : 150, narrow ? 5 : 6, theme, "-2.1s");

  // tagline + meta
  const tagSize = narrow ? 27 : 22;
  const tagLines = wrap(SERIF_ITALIC, profile.tagline, tagSize, narrow ? 500 : 440);
  const tagY = narrow ? 314 : 322;
  out += textBlock(SERIF_ITALIC, tagLines, cx, tagY, tagSize, theme.ink, narrow ? 38 : 30);
  const metaY = narrow ? 424 : 392;
  const metaText = narrow ? "LOCAL-FIRST · CRDT · AGENTIC AI" : profile.meta;
  out += text(SANS_MEDIUM, metaText, narrow ? cx : cx + 12, metaY, narrow ? 16 : 12.5, theme.muted, {
    tracking: (narrow ? 16 : 12.5) * 0.15,
  });

  return svgDoc({
    w,
    h,
    title: `${profile.name} — containment log, file 001`,
    desc: `${profile.name}. ${profile.tagline} ${profile.meta}. India, ${profile.year}.`,
    body: out,
    theme,
    narrow,
    defs: `<pattern id="tone" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="2" cy="2" r="1.7" fill="${theme.ink}" opacity=".55"/></pattern>`,
  });
}

function benchDiagram(x, y, w, h, theme) {
  const wide = w <= 250;
  let out = rect(x, y, w, h, theme.card, ` rx="6" stroke="${theme.cardLine}"`);
  out += circle(x + 16, y + 12, 2.5, theme.cardText);
  out += circle(x + 28, y + 12, 2.5, theme.cardText, ' opacity=".6"');
  out += circle(x + 40, y + 12, 2.5, theme.cardText, ' opacity=".35"');
  const prompt = "> learn_by_doing";
  const pSize = wide ? 13.5 : 15;
  out += text(SANS_MEDIUM, prompt, x + 16, y + 48, pSize, theme.cardText, { tracking: 0.4 });
  const pw = measure(SANS_MEDIUM, prompt, pSize, 0.4);
  out += rect(x + 24 + pw, y + 48 - pSize + 3, 8, 14, CARD_ACCENT, ' class="caret"');
  // ASCII quest party: Pip (left) faces the slime (right)
  const asciiSize = wide ? 12.5 : 13.5;
  const ascii = [
    { s: "   |       .-. ", cls: true },
    { s: "  (o o)   (o o)" },
    { s: "   ---     --- " },
  ];
  const asciiY = y + (h >= 120 ? 70 : 64);
  ascii.forEach((row, i) => {
    out += text(MONO, row.s, x + 16, asciiY + i * 16, asciiSize, theme.cardText, {
      extra: row.cls ? ' class="pin-pulse"' : "",
    });
  });
  const qSize = wide ? 11.5 : 13;
  out += text(SANS, "QUEST", x + 16, y + h - 13, qSize, theme.cardText, { tracking: qSize * 0.14 });
  const tickY = y + h - 24;
  out += rect(x + 68, tickY, 12, 12, CARD_ACCENT, ' class="tick"');
  out += rect(x + 86, tickY, 12, 12, CARD_ACCENT, ' class="tick tick2"');
  out += rect(x + 104, tickY, 12, 12, CARD_ACCENT, ' class="tick tick3"');
  out += rect(x + 122, tickY, 12, 12, "none", ` stroke="${theme.cardText}" opacity=".6"`);
  return out;
}

function docfixDiagram(x, y, w, h, theme) {
  const cx = x + w / 2;
  const rotate = `rotate(-2 ${cx} ${y + h / 2})`;
  let out = rect(x, y, w, h, theme.card, ` rx="6" stroke="${theme.cardLine}"`);
  out += `<g transform="${rotate}">`;
  const dx = x + w * 0.18;
  const dw = w * 0.64;
  const dy = y + 14;
  const dh = h - 28;
  out += rect(dx, dy, dw, dh, "#efe7d0", ' rx="3"');
  out += rect(dx + 14, dy + 14, dw * 0.62, 5, "#6f6752", ' rx="2" opacity=".85"');
  out += rect(dx + 14, dy + 26, dw * 0.78, 5, "#6f6752", ' rx="2" opacity=".7"');
  out += rect(dx + 14, dy + 38, dw * 0.5, 5, "#6f6752", ' rx="2" opacity=".85"');
  out += rect(dx + 14, dy + 50, dw * 0.7, 5, "#6f6752", ' rx="2" opacity=".65"');
  out += line(cx, dy + 10, cx, dy + dh - 10, DOC_ACCENT, 'stroke-width="2"');
  const cursor =
    '<path d="M0 0 L16 6 L7 8 L11 17 L6 19 L3 10 L0 13 Z" fill="COLOR"/>';
  out += `<g transform="translate(${cx - 10} ${dy + 24})"><g class="conv-l">${cursor.replace("COLOR", DOC_INK)}</g></g>`;
  out += `<g transform="translate(${cx + 10} ${dy + 44}) scale(-1 1)"><g class="conv-r">${cursor.replace("COLOR", DOC_ACCENT)}</g></g>`;
  // fusion burst where the cursors meet
  const bx = cx;
  const by = dy + 34;
  let burst = `<g class="breathe">`;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    burst += line(
      bx + Math.cos(a) * 7,
      by + Math.sin(a) * 7,
      bx + Math.cos(a) * 13,
      by + Math.sin(a) * 13,
      DOC_ACCENT,
      'stroke-width="2" stroke-linecap="round"',
    );
  }
  burst += "</g>";
  out += burst;
  out += circle(bx, by, 3.5, DOC_ACCENT, ' class="pin-pulse"');
  out += "</g>";
  return out;
}

function workRow({ narrow, theme, work }) {
  const isBench = work.name === "Bench";
  const w = narrow ? NARROW_W : WIDE;
  const m = narrow ? 40 : 64;
  const sx = m;
  const sw = w - m * 2;
  const cx = narrow ? 56 : 88;
  const rightX = sx + sw - (narrow ? 16 : 24);
  const chipSize = narrow ? 16.5 : 12.5;
  const chipW = Math.round(measure(SANS_MEDIUM, work.exhibit, chipSize, chipSize * 0.14)) + 30;
  const chipH = narrow ? 32 : 28;
  const titleY = narrow ? 98 : 102;
  const titleSize = narrow ? 42 : 38;
  const descSize = narrow ? 23 : 17.5;
  const descLead = narrow ? 31 : 25;
  const descX = cx;
  const descY = narrow ? 134 : 130;
  const descLines = wrap(SANS, work.desc, descSize, narrow ? 488 : 470);
  const descEnd = descY + (descLines.length - 1) * descLead;
  const statusSize = narrow ? 16.5 : 12.5;
  const statusY = narrow ? 50 : 48;
  const statusX = narrow ? rightX : rightX - 26;

  let diagramH;
  let diagramY;
  let h;
  let repoY;
  if (narrow) {
    diagramY = descEnd + 26;
    diagramH = 124;
    repoY = diagramY + diagramH + 34;
    h = repoY + 24;
  } else {
    diagramH = 132;
    diagramY = 62;
    repoY = descEnd + 34;
    h = Math.max(repoY + 28, diagramY + diagramH + 24);
  }

  let out = "";
  out += sheet(sx, 8, sw, h - 16, theme);

  // exhibit chip with pin
  const chipY = narrow ? 22 : 24;
  out += rect(cx, chipY, chipW, chipH, "none", ` stroke="${theme.accent}" stroke-width="1.5"`);
  out += text(SANS_MEDIUM, work.exhibit, cx + 15, chipY + chipH / 2 + chipSize * 0.36, chipSize, theme.accent, {
    tracking: chipSize * 0.14,
  });
  out += circle(cx + 2, chipY + 2, 4, theme.accent, ' class="pin-pulse"');

  // status + arrow
  const statusW = measure(SANS_MEDIUM, work.status, statusSize, statusSize * 0.15);
  if (work.status === "LIVE") {
    out += circle(statusX - statusW - 12, statusY - 4, narrow ? 3.2 : 2.6, theme.accent, ' class="breathe"');
  }
  out += text(SANS_MEDIUM, work.status, statusX, statusY, statusSize, work.status === "LIVE" ? theme.accent : theme.faint, {
    tracking: statusSize * 0.15,
    anchor: "end",
  });
  out += text(SERIF_MEDIUM, work.name, descX, titleY, titleSize, theme.ink);
  out += textBlock(SANS, descLines, descX, descY, descSize, theme.muted, descLead);

  if (narrow) {
    const dw = isBench ? 340 : 320;
    out += isBench
      ? benchDiagram(cx, diagramY, dw, diagramH, theme)
      : docfixDiagram(cx, diagramY, dw, diagramH, theme);
  } else {
    const dw = 216;
    const dx = rightX - dw;
    out += isBench
      ? benchDiagram(dx, diagramY, dw, diagramH, theme)
      : docfixDiagram(dx, diagramY, dw, diagramH, theme);
  }

  out += text(SANS, work.repo, descX, repoY, narrow ? 16.5 : 12.5, theme.faint, {
    tracking: (narrow ? 16.5 : 12.5) * 0.145,
  });

  return svgDoc({
    w,
    h,
    title: `${work.exhibit} — ${work.name}: ${work.desc}`,
    desc: work.alt,
    body: out,
    theme,
    narrow,
  });
}

function pipJar({ x, y, w, h, theme, narrow }) {
  const lidH = narrow ? 30 : 26;
  const glassX = x + (narrow ? 14 : 8);
  const glassW = w - (narrow ? 28 : 16);
  const glassY = y + lidH;
  const glassH = h - lidH;
  const pipSize = narrow ? 88 : 92;
  const pipX = glassX + (glassW - pipSize) / 2;
  const pipY = glassY + (narrow ? 14 : 30);
  const tapeW = narrow ? 216 : 172;
  const tapeH = narrow ? 38 : 30;
  const tapeX = glassX + (glassW - tapeW) / 2;
  const tapeY = glassY + glassH - tapeH - (narrow ? 8 : 14);
  const tapeText = "PIP — DO NOT TAP GLASS";
  const tapeSize = narrow ? 16 : 11.5;
  const tcx = tapeX + tapeW / 2;
  const tcy = tapeY + tapeH / 2;
  let out = "";
  out += rect(x, y, w, lidH, theme.tag, ` rx="4" stroke="${theme.hairline}"`);
  for (let i = 0; i < 7; i++) {
    const lx = x + 14 + i * ((w - 28) / 6);
    out += line(lx, y + 6, lx, y + lidH - 6, theme.ink, 'stroke-width="2" opacity=".3"');
  }
  out += rect(glassX, glassY, glassW, glassH, theme.card, ` rx="16" stroke="${theme.cardLine}" stroke-width="2"`);
  out += rect(glassX + 16, glassY + 18, 10, glassH - 60, "#ffffff", ' rx="5" opacity=".16"');
  // condensation doodle: a sweat drop and a small heart, drawn in the fog
  const dropX = glassX + (narrow ? 36 : 26);
  const dropY = glassY + (narrow ? 54 : 46);
  out += `<path d="M${dropX} ${dropY - 11} C${dropX + 6} ${dropY - 2} ${dropX + 9} ${dropY + 3} ${dropX + 9} ${dropY + 9} a9 9 0 1 1 -18 0 C${dropX - 9} ${dropY + 3} ${dropX - 6} ${dropY - 2} ${dropX} ${dropY - 11} Z" fill="#cfe8dc" opacity=".75"/>`;
  out += `<path transform="translate(${dropX + 17} ${dropY + 24})" d="M0 3 C-1 -3 -8 -3 -8 2 C-8 7 0 11 0 13 C0 11 8 7 8 2 C8 -3 1 -3 0 3 Z" fill="${CARD_ACCENT}" opacity=".9" class="pin-pulse"/>`;
  out += pip(pipX, pipY, pipSize, theme);
  out += `<g transform="rotate(-2 ${tcx} ${tcy})">${rect(tapeX, tapeY, tapeW, tapeH, theme.tag, ` stroke="${theme.hairline}"`)}${text(SANS_MEDIUM, tapeText, tcx, tapeY + tapeH / 2 + tapeSize * 0.36, tapeSize, theme.ink, { tracking: tapeSize * 0.1, anchor: "middle" })}</g>`;
  return out;
}

function specimen({ narrow, theme }) {
  const w = narrow ? NARROW_W : WIDE;
  const h = narrow ? 560 : 292;
  const m = narrow ? 40 : 64;
  const sx = m;
  const sw = w - m * 2;
  const cx = narrow ? 56 : 88;
  const rightX = sx + sw - (narrow ? 16 : 24);
  let out = "";
  out += sheet(sx, 8, sw, h - 16, theme);
  out += head(cx, rightX, narrow ? 52 : 50, "03", "SPECIMEN — LIVE", theme, {
    size: narrow ? 17.5 : 12.5,
  });

  if (narrow) {
    out += text(SERIF_ITALIC, "Teaching Pip new tricks.", cx, 112, 34, theme.ink);
    const lines = wrap(SERIF, profile.now, 26, 500);
    out += textBlock(SERIF, lines, cx, 154, 26, theme.ink, 36);
    const linkY = 292;
    out += circle(cx + 3, linkY - 5, 3.6, theme.accent, ' class="breathe"');
    out += text(SANS_MEDIUM, profile.nowLabel, cx + 20, linkY, 17, theme.accent, { tracking: 17 * 0.15 });
    const lw = measure(SANS_MEDIUM, profile.nowLabel, 17, 17 * 0.15);
    out += arrow(cx + 20 + lw + 9, linkY, theme.accent, 12);
    out += text(SANS, "SPECIMEN / 03", cx, 348, 17, theme.faint, { tracking: 17 * 0.145 });
    out += pipJar({ x: cx, y: 352, w: 300, h: 186, theme, narrow });
  } else {
    out += text(SERIF_ITALIC, "Teaching Pip new tricks.", cx, 118, 31, theme.ink);
    const lines = wrap(SERIF, profile.now, 20, 500);
    out += textBlock(SERIF, lines, cx, 160, 20, theme.ink, 29);
    const linkY = 160 + (lines.length - 1) * 29 + 38;
    out += circle(cx + 2, linkY - 4, 2.6, theme.accent, ' class="breathe"');
    out += text(SANS_MEDIUM, profile.nowLabel, cx + 15, linkY, 13, theme.accent, { tracking: 13 * 0.15 });
    const lw = measure(SANS_MEDIUM, profile.nowLabel, 13, 13 * 0.15);
    out += arrow(cx + 15 + lw + 8, linkY, theme.accent, 9);
    out += text(SANS, "SPECIMEN / 03", 620, 36, 12.5, theme.faint, { tracking: 12.5 * 0.145 });
    out += pipJar({ x: 620, y: 46, w: 192, h: 216, theme, narrow });
  }

  return svgDoc({
    w,
    h,
    title: "Specimen 03 — Pip, live",
    desc: `${profile.now} Do not tap glass.`,
    body: out,
    theme,
    narrow,
  });
}

function linksLabel({ narrow, theme }) {
  const w = narrow ? NARROW_W : WIDE;
  const h = narrow ? 92 : 92;
  const m = narrow ? 40 : 64;
  const sx = m;
  const sw = w - m * 2;
  const cx = narrow ? 56 : 88;
  const rightX = sx + sw - (narrow ? 16 : 24);
  let out = "";
  out += sheet(sx, 8, sw, h - 16, theme);
  out += line(cx, 24, rightX, 24, theme.accent, 'stroke-width="2" opacity=".75"');
  out += head(cx, rightX - 34, narrow ? 58 : 58, "04", "ELSEWHERE — INDEX CARD", theme, {
    right: "FIND ME",
    size: narrow ? 17.5 : 12.5,
  });
  out += circle(rightX - 6, 52, 9, theme.paper, ` stroke="${theme.hairline}"`);
  return svgDoc({
    w,
    h,
    title: "04 — elsewhere",
    desc: "Elsewhere: GitHub, X, LinkedIn, and Bench.",
    body: out,
    theme,
    narrow,
  });
}

function pill({ label, theme, narrow = false, rot = 0 }) {
  const textSize = 15;
  const tracking = 0.5;
  const padX = narrow ? 20 : 26;
  const textW = measure(SANS_MEDIUM, label, textSize, tracking);
  const w = Math.round(textW + padX * 2 + 22);
  const h = narrow ? 46 : 52;
  const pad = 5;
  const W = w + pad * 2;
  const H = h + pad * 2;
  const baseline = h / 2 + textSize * 0.36;
  let inner = "";
  inner += rect(0.5, 0.5, w - 1, h - 1, theme.tag, ` stroke="${theme.hairline}"`);
  inner += text(SANS_MEDIUM, label, padX, baseline, textSize, theme.ink, { tracking });
  inner += arrow(w - padX - 10, baseline + 2, theme.accent, 9);
  const body = `<g transform="translate(${pad} ${pad})${rot ? ` rotate(${rot} ${w / 2} ${h / 2})` : ""}">${inner}</g>`;
  return svgDoc({
    w: W,
    h: H,
    title: label,
    desc: `Link to ${label}`,
    body,
    theme: { ...theme, paper: theme.tag },
    narrow,
  });
}

function footer({ narrow, theme }) {
  const w = narrow ? NARROW_W : WIDE;
  const h = narrow ? 344 : 284;
  const m = narrow ? 40 : 64;
  const sx = m;
  const sw = w - m * 2;
  const cx = narrow ? 56 : 88;
  const rightX = sx + sw - (narrow ? 16 : 24);
  const stampText = `CASE OPEN — ${profile.closing.replace(/\.$/, "").toUpperCase()}`;
  let out = "";
  out += sheet(sx, 8, sw, h - 16, theme);
  out += head(cx, rightX, narrow ? 54 : 52, "05", "CASE STATUS", theme, {
    right: profile.year.toString(),
    size: narrow ? 17.5 : 12.5,
  });

  if (narrow) {
    const size = 17;
    const swid = stampWidth(stampText, size);
    const stampX = Math.round((w - swid) / 2);
    out += burstEnds(stampX, 82, swid, size + 30, theme);
    out += stamp(stampText, stampX, 82, theme, size, -4);
    const colSize = 16.5;
    ["SHUBHAM AGRAWAL", "INDIA · 2026", "NEWSREADER / INSTRUMENT SANS"].forEach((ln, i) => {
      out += text(SANS, ln, cx, 182 + i * 22, colSize, theme.faint, { tracking: colSize * 0.14 });
    });
    out += asciiCat(rightX, 188, 14, theme);
    const d = `M${cx} 262 L${cx} 272 L352 272`;
    out += stringPulse(d, theme);
    out += circle(cx, 262, 3, theme.accent, ' class="pin-pulse"');
    out += circle(352, 272, 3.5, theme.accent, ' class="pin-pulse"');
    out += text(SANS, `GITHUB.COM/${profile.handle.toUpperCase()}`, cx, 312, 16.5, theme.faint, {
      tracking: 16.5 * 0.145,
    });
    out += text(SANS, "DRAWN AS SVG", rightX, 312, 16.5, theme.faint, {
      tracking: 16.5 * 0.145,
      anchor: "end",
    });
  } else {
    const size = 20;
    const stampX = cx + 16;
    const stampW = stampWidth(stampText, size);
    out += burstEnds(stampX, 86, stampW, size + 30, theme);
    out += stamp(stampText, stampX, 86, theme, size, -4);
    const colSize = 12.5;
    ["SHUBHAM AGRAWAL", "INDIA · 2026", "NEWSREADER / INSTRUMENT SANS"].forEach((ln, i) => {
      out += text(SANS, ln, rightX, 104 + i * 20, colSize, theme.faint, {
        tracking: colSize * 0.14,
        anchor: "end",
      });
    });
    out += asciiCat(rightX, 178, 13, theme);
    const d = `M${cx + 16} 196 L${cx + 16} 228 L520 228`;
    out += stringPulse(d, theme);
    out += circle(cx + 16, 196, 3, theme.accent, ' class="pin-pulse"');
    out += circle(520, 228, 3.5, theme.accent, ' class="pin-pulse"');
    out += text(SANS, `GITHUB.COM/${profile.handle.toUpperCase()}`, cx, 260, 12.5, theme.faint, {
      tracking: 12.5 * 0.145,
    });
    out += text(SANS, "DRAWN AS SVG · FILED FROM INDIA", rightX, 260, 12.5, theme.faint, {
      tracking: 12.5 * 0.145,
      anchor: "end",
    });
  }

  return svgDoc({
    w,
    h,
    title: "Case status",
    desc: `Case open. ${profile.closing} ${profile.name}, ${profile.location}, ${profile.year}.`,
    body: out,
    theme,
    narrow,
  });
}

variants("hero", hero);
for (const work of profile.works) {
  const key = work.name.toLowerCase();
  variants(`work-${key}`, (args) => workRow({ ...args, work }));
}
variants("specimen", specimen);
variants("links-label", linksLabel);
variants("footer", footer);
for (const p of profile.pills) {
  add(`pill-${p.label.toLowerCase()}-light`, pill({ label: p.label, theme: LIGHT, rot: p.rot }));
  add(`pill-${p.label.toLowerCase()}-dark`, pill({ label: p.label, theme: DARK, rot: p.rot }));
  add(`pill-${p.label.toLowerCase()}-narrow`, pill({ label: p.label, theme: NARROW, narrow: true, rot: p.rot }));
}

for (const [name, svg] of generated) {
  const file = new URL(`${name}.svg`, assetsDir);
  await mkdir(dirname(fileURLToPath(file)), { recursive: true });
  await writeFile(file, `${svg}\n`);
}

function assetBase(forReadme) {
  if (!forReadme) return "../assets/";
  if (!pin) return "assets/";
  const sha = execSync("git rev-parse HEAD", { cwd: rootPath }).toString().trim();
  return `https://raw.githubusercontent.com/${profile.handle}/${profile.handle}/${sha}/assets/`;
}

function picture(base, name, alt, { narrow = true, width = "100%" } = {}) {
  const src = (v) => `${base}${name}-${v}.svg`;
  return `<picture>${narrow ? `<source media="(max-width: 700px)" srcset="${src("narrow")}">` : ""}<source media="(prefers-color-scheme: dark)" srcset="${src("dark")}"><img src="${src("light")}" alt="${esc(alt)}" width="${width}"></picture>`;
}

function link(href, inner) {
  return `<a href="${esc(href)}">${inner}</a>`;
}

const heroAlt = `${profile.name} — file 001, the operator. ${profile.tagline} ${profile.meta}.`;
const specimenAlt = `Specimen 03, Pip. ${profile.now} ${profile.nowLabel}. Do not tap glass.`;
const linksAlt = "04 — elsewhere. Index card: GitHub, X, LinkedIn, and Bench.";
const footerAlt = `Case status: case open, still building. ${profile.name}, ${profile.location}, ${profile.year}.`;

function page(base) {
  const pics = {
    hero: picture(base, "hero", heroAlt),
    bench: picture(base, "work-bench", profile.works[0].alt),
    docfix: picture(base, "work-docfix", profile.works[1].alt),
    specimen: picture(base, "specimen", specimenAlt),
    linksLabel: picture(base, "links-label", linksAlt),
    footer: picture(base, "footer", footerAlt),
  };
  const pills = profile.pills
    .map((p) => {
      const name = `pill-${p.label.toLowerCase()}`;
      const light = `${base}${name}-light.svg`;
      const dark = `${base}${name}-dark.svg`;
      const narrow = `${base}${name}-narrow.svg`;
      return link(
        p.href,
        `<picture><source media="(max-width: 700px)" srcset="${narrow}"><source media="(prefers-color-scheme: dark)" srcset="${dark}"><img src="${light}" alt="${esc(p.alt ?? p.label)}"></picture>`,
      );
    })
    .join(" ");
  return { pics, pills };
}

const readmePics = page(assetBase(true));
const readme = `<p>${readmePics.pics.hero}</p>

<p>${link(profile.works[0].href, readmePics.pics.bench)}${link(profile.works[1].href, readmePics.pics.docfix)}</p>

<p>${link(profile.links.bench, readmePics.pics.specimen)}</p>

<p>${readmePics.pics.linksLabel}${readmePics.pills}</p>

<p>${readmePics.pics.footer}</p>
`;
await writeFile(new URL("README.md", root), readme);

const previewPics = page(assetBase(false));
const previewHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="data:,">
<title>README preview — ${esc(profile.name)}</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #ffffff; color: #1f2328; font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  header { border-bottom: 1px solid #d8dee4; padding: 14px 0; }
  .wrap { width: min(880px, 100% - 48px); margin: 0 auto; }
  header .wrap { display: flex; justify-content: space-between; gap: 24px; align-items: baseline; }
  header b { font-weight: 600; letter-spacing: -0.01em; font-size: 13px; white-space: nowrap; }
  header span { color: #6e7781; font-size: 12px; white-space: nowrap; }
  .readme { width: min(846px, 100% - 48px); margin: 28px auto 72px; }
  .readme p { margin: 0 0 16px; line-height: 1.5; }
  .readme img { max-width: 100%; height: auto; }
  .readme a { display: inline-block; }
  @media (prefers-color-scheme: dark) {
    body { background: #0d1117; color: #e6edf3; }
    header { border-color: #30363d; }
    header span { color: #8b949e; }
  }
  @media (max-width: 700px) {
    .wrap, .readme { width: calc(100% - 32px); }
    header span { display: none; }
  }
</style>
</head>
<body>
<header><div class="wrap"><b>github.com/${esc(profile.handle)}</b><span>README preview — light / dark follows your system</span></div></header>
<main class="readme">
<p>${previewPics.pics.hero}</p>
<p>${link(profile.works[0].href, previewPics.pics.bench)}${link(profile.works[1].href, previewPics.pics.docfix)}</p>
<p>${link(profile.links.bench, previewPics.pics.specimen)}</p>
<p>${previewPics.pics.linksLabel}${previewPics.pills}</p>
<p>${previewPics.pics.footer}</p>
</main>
</body>
</html>
`;
await mkdir(previewDir, { recursive: true });
await writeFile(new URL("index.html", previewDir), previewHtml);

console.log(`rendered ${generated.size} assets`);
if (pin) console.log(`README pinned to ${assetBase(true)}`);
