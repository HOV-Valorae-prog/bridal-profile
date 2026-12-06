// Draws a 1080×1920 Instagram Story card in the browser and shares/downloads it.

function fontVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  ctx.fillText(line, x, y);
  return y + lh;
}

export async function makeShareCard(opts: {
  silhouette: string; glow: string; depth: string; skinHex: string; handle: string; site: string;
}): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080, H = 1920;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const deco = fontVar("--f-deco", "Georgia");
  const cin = fontVar("--f-cinzel", "Georgia");
  const body = fontVar("--f-body", "Georgia");

  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#f6ecec"); g.addColorStop(1, "#e9dcd6");
  x.fillStyle = g; x.fillRect(0, 0, W, H);

  x.strokeStyle = "#a1474d"; x.lineWidth = 4;
  x.strokeRect(60, 60, W - 120, H - 120);
  x.lineWidth = 1.5; x.strokeRect(80, 80, W - 160, H - 160);

  x.textAlign = "center";
  x.fillStyle = "#6b4348";
  x.font = `600 36px ${cin}`;
  x.fillText("MY BRIDAL PROFILE", W / 2, 260);

  x.fillStyle = "#4a3b3b";
  x.font = `700 92px ${deco}`;
  let y = wrap(x, `${opts.silhouette} Silhouette`, W / 2, 470, 860, 110);
  x.font = `700 72px ${deco}`;
  x.fillStyle = "#a1474d";
  y = wrap(x, opts.glow, W / 2, y + 10, 860, 90);

  // skin swatch
  const cy = y + 220;
  x.beginPath(); x.arc(W / 2, cy, 150, 0, Math.PI * 2);
  x.fillStyle = "#fff"; x.fill();
  x.beginPath(); x.arc(W / 2, cy, 134, 0, Math.PI * 2);
  x.fillStyle = opts.skinHex; x.fill();

  x.fillStyle = "#4a3b3b";
  x.font = `600 48px ${cin}`;
  x.fillText(opts.depth, W / 2, cy + 260);
  x.font = `400 44px ${body}`;
  x.fillStyle = "#5e514e";
  wrap(x, "Discover your bridal silhouette, your glow & your perfect colours", W / 2, cy + 360, 820, 62);

  x.fillStyle = "#a1474d";
  x.font = `600 46px ${cin}`;
  if (opts.handle) x.fillText("@" + opts.handle.replace(/^@/, ""), W / 2, H - 260);
  x.font = `400 36px ${body}`;
  x.fillStyle = "#6b5d5a";
  x.fillText(opts.site.replace(/^https?:\/\//, ""), W / 2, H - 190);

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("canvas"))), "image/png"));
}

export async function shareOrDownload(blob: Blob, filename = "my-bridal-profile.png") {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: "My Bridal Profile" }); return "shared"; }
    catch (e) { if (e instanceof Error && e.name === "AbortError") return "cancelled"; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return "downloaded";
}
