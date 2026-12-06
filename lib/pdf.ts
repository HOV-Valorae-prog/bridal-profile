import "server-only";
// Builds the paid report as a real PDF file the bride can save to her phone.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import type { Report } from "./engine";

const W = 595.28, H = 841.89, M = 48;
const ROSE = hex("#a1474d"), INK = hex("#4a3b3b"), SOFT = hex("#6b5d5a"), LINE = hex("#e3dfda"), BG = hex("#f8f1ef");

function hex(h: string): RGB {
  const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

// Standard PDF fonts only cover Latin-1 style characters; swap or drop the rest.
const SWAP: Record<string, string> = { "→": "->", "←": "<-", "≈": "~", "✓": "", "♥": "", "💕": "", " ": " " };
function clean(font: PDFFont, s: string) {
  let out = "";
  for (const ch of s) {
    if (ch === "\n") { out += ch; continue; }
    const c = SWAP[ch] ?? ch;
    try { font.encodeText(c); out += c; } catch { /* unsupported glyph */ }
  }
  return out;
}

export async function buildReportPdf(r: Report, name: string, orderId: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Personal Style Report — ${name}`);
  doc.setAuthor("Your Bridal Profile");
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const italic = await doc.embedFont(StandardFonts.TimesRomanItalic);

  let page: PDFPage = null!;
  let y = 0;
  const newPage = () => {
    page = doc.addPage([W, H]);
    page.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: ROSE, borderWidth: 1 });
    y = H - M - 10;
  };
  const need = (h: number) => { if (y - h < M + 20) newPage(); };

  const text = (s: string, font: PDFFont, size: number, color = INK, x = M, maxW = W - 2 * M, lh = size * 1.45) => {
    for (const para of clean(font, s).split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { y -= lh * 0.4; continue; }
      let line = "";
      const flush = () => { need(lh); page.drawText(line, { x, y: y - size, size, font, color }); y -= lh; };
      for (const w of words) {
        const t = line ? line + " " + w : w;
        if (font.widthOfTextAtSize(t, size) > maxW && line) { flush(); line = w; } else line = t;
      }
      if (line) flush();
    }
  };
  const centered = (s: string, font: PDFFont, size: number, color = INK) => {
    const c = clean(font, s);
    need(size * 1.5);
    page.drawText(c, { x: (W - font.widthOfTextAtSize(c, size)) / 2, y: y - size, size, font, color });
    y -= size * 1.5;
  };
  const heading = (s: string) => {
    need(60);
    y -= 10;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.6, color: LINE });
    y -= 10;
    text(s, bold, 15, ROSE);
    y -= 2;
  };
  const chips = (cols: { name: string; hex: string }[], size: number) => {
    const colW = (W - 2 * M) / 4;
    for (let i = 0; i < cols.length; i += 4) {
      need(size + 26);
      cols.slice(i, i + 4).forEach((c, j) => {
        const x = M + j * colW;
        page.drawCircle({ x: x + size / 2, y: y - size / 2, size: size / 2, color: hex(c.hex), borderColor: LINE, borderWidth: 1 });
        const label = clean(serif, c.name);
        const fs = 9.5;
        let t = label;
        while (serif.widthOfTextAtSize(t, fs) > colW - size - 12 && t.length > 3) t = t.slice(0, -1);
        page.drawText(t === label ? t : t.slice(0, -1) + "…", { x: x + size + 6, y: y - size / 2 - 3, size: fs, font: serif, color: INK });
      });
      y -= size + 12;
    }
  };

  // Cover block
  newPage();
  page.drawRectangle({ x: 19, y: H - 19 - 210, width: W - 38, height: 210, color: BG });
  y -= 6;
  centered("YOUR PERSONAL STYLE REPORT", bold, 11, SOFT);
  y -= 6;
  centered(r.headline, bold, 24, INK);
  centered(r.bodyName, italic, 15, ROSE);
  y -= 6;
  page.drawCircle({ x: W / 2, y: y - 24, size: 26, color: rgb(1, 1, 1) });
  page.drawCircle({ x: W / 2, y: y - 24, size: 22, color: hex(r.skinHex) });
  y -= 58;
  centered(`${r.depth}  ·  ${r.undertone} undertone`, serif, 12, SOFT);
  y -= 18;
  text(`Prepared for ${name}  ·  ${orderId}`, italic, 10.5, SOFT);

  heading("Colours that make you glow");
  chips(r.palette, 22);

  for (const s of r.sections) {
    heading(s.title);
    text(s.text, serif, 11.5);
  }

  if (r.looks.length) {
    heading("Your event-by-event looks");
    for (const l of r.looks) {
      need(90);
      y -= 4;
      text(l.event, bold, 13, INK);
      chips(l.colours, 16);
      text(l.text, serif, 11.5);
      y -= 6;
    }
  }

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const f = `Your Bridal Profile  ·  ${orderId}  ·  ${i + 1} / ${pages.length}`;
    p.drawText(f, { x: (W - serif.widthOfTextAtSize(f, 8.5)) / 2, y: 26, size: 8.5, font: serif, color: SOFT });
  });
  return doc.save();
}
