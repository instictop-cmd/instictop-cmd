import { readFile } from "node:fs/promises";
import opentype from "opentype.js";

const fontDir = new URL("../../assets/fonts/", import.meta.url);

async function loadFont(file) {
  const buf = await readFile(new URL(file, fontDir));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return opentype.parse(ab);
}

export const fonts = {
  serif: await loadFont("newsreader-400.woff"),
  serifMedium: await loadFont("newsreader-500.woff"),
  serifItalic: await loadFont("newsreader-400-italic.woff"),
  sans: await loadFont("instrument-sans-400.woff"),
  sansMedium: await loadFont("instrument-sans-500.woff"),
  mono: await loadFont("ibm-plex-mono-400.woff"),
  monoMedium: await loadFont("ibm-plex-mono-500.woff"),
};

export function measure(font, text, size, tracking = 0) {
  const base = font.getAdvanceWidth(text, size, { kerning: true });
  if (!tracking) return base;
  const count = [...text].filter((ch) => ch !== " ").length;
  return base + Math.max(0, count) * tracking;
}

export function pathData(font, text, x, y, size, tracking = 0) {
  if (!tracking) {
    return font.getPath(text, x, y, size, { kerning: true }).toPathData(2);
  }
  let cursor = x;
  const parts = [];
  for (const ch of [...text]) {
    if (ch === " ") {
      cursor += font.getAdvanceWidth(" ", size) + tracking;
      continue;
    }
    parts.push(font.getPath(ch, cursor, y, size, { kerning: false }).toPathData(2));
    cursor += font.getAdvanceWidth(ch, size) + tracking;
  }
  return parts.join(" ");
}

export function textWidth(font, text, size, tracking = 0) {
  return measure(font, text, size, tracking);
}

export function wrap(font, text, size, maxWidth, tracking = 0) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (!line || measure(font, trial, size, tracking) <= maxWidth) {
      line = trial;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}
