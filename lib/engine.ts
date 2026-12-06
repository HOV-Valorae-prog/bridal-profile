import "server-only";
// The paid recommendation engine. Server-only: none of this text is ever
// shipped to the browser until an order is paid.
import { BODY_NAMES, BODY_SUMMARY, heightBand, ratioText, type BodyKey } from "./body";
import type { Undertone } from "./skin";
import type { CleanProfile, EventName } from "./profile";

export interface Colour { name: string; hex: string; tag: "rich" | "soft" | "bright" | "metal" }
export interface Section { title: string; text: string }
export interface Look { event: string; colours: Colour[]; text: string }
export interface Report {
  headline: string;
  bodyName: string;
  undertone: Undertone;
  depth: string;
  skinHex: string;
  palette: Colour[];
  sections: Section[];
  looks: Look[];
  aiWritten?: boolean;
}

const BODY: Record<BodyKey, { why: string; outfit: string; neck: string; fabric: string; dupatta: string; avoid: string; work: string; blouse: string }> = {
  hourglass: {
    why: "Your bust and hips are balanced with a clearly defined waist, so styles that follow your natural waistline will flatter you most.",
    outfit: "Fitted-bodice lehenga with a mermaid or fit-and-flare skirt, or a nipped-waist anarkali/peshwas",
    neck: "Sweetheart, V-neck or square neckline",
    fabric: "Raw silk, velvet, satin-silk and fine zardozi on net",
    dupatta: "A light single-shoulder drape that keeps your waist visible",
    avoid: "Boxy cuts and heavily layered skirts that hide your waist",
    work: "Place embroidery evenly so your waist stays the focal point; a contrast or embellished waistband works beautifully.",
    blouse: "Choli ending at the natural waist, fitted through the bust",
  },
  pear: {
    why: "Your hips are fuller than your bust. Drawing the eye upward and letting the skirt skim over the hips creates perfect balance.",
    outfit: "A-line lehenga with a flowing skirt and a richly embroidered, structured choli",
    neck: "Boat, off-shoulder or heavily worked neckline to broaden the shoulder line",
    fabric: "Georgette, crepe-silk or soft organza for the skirt, with the heavier work on the bodice",
    dupatta: "Pinned over both shoulders, with some volume above the waist",
    avoid: "Heavy embroidery, stiff volume or horizontal borders at the hip",
    work: "Concentrate heavy zardozi, sequins and stones on the choli and neckline; keep the skirt border light and tonal.",
    blouse: "Structured choli with detailed shoulders or statement sleeves",
  },
  apple: {
    why: "You carry weight around the midsection, usually with slimmer arms and legs. Long, flowing vertical lines are your best friend.",
    outfit: "Empire-waist or floor-length anarkali/peshwas, or a straight-flow lehenga with a longer choli or kurti",
    neck: "Deep V or plunging U neckline to lengthen the torso",
    fabric: "Chiffon, georgette, soft crepe and lightweight banarasi",
    dupatta: "A long vertical drape from one shoulder that creates length",
    avoid: "Clingy fabrics, short cropped cholis and wide belts at the waist",
    work: "Use vertical lines: long panels, vertical embroidery and a flowing skirt. Keep the work soft around the midsection.",
    blouse: "Longer choli or short kurti that skims over the midsection",
  },
  rectangle: {
    why: "Your bust, waist and hips are similar in width — a sleek frame that carries volume and layering beautifully to create curves.",
    outfit: "Layered or ruffled lehenga, a peplum choli, or a voluminous can-can skirt",
    neck: "Sweetheart, halter or structured neckline",
    fabric: "Organza, tissue, brocade and layered net",
    dupatta: "A pleated drape across the body for dimension",
    avoid: "Straight column cuts with no waist detail",
    work: "Add dimension with layered borders, scalloped hems and embroidery at the bust and hips to build curves.",
    blouse: "Peplum or belted choli that creates a waist",
  },
  inverted: {
    why: "Your shoulders and bust are broader than your hips. Adding volume below the waist balances your upper body beautifully.",
    outfit: "Full-flare lehenga or gharara with volume at the hips and a simple, clean choli",
    neck: "Plain V or scoop neckline",
    fabric: "Banarasi, brocade or raw silk for the skirt, with a light chiffon or net top",
    dupatta: "Light, draped low at the hip",
    avoid: "Puff sleeves, boat necks and heavy shoulder embellishment",
    work: "Put the statement work on the skirt and hem. Keep the choli simple and avoid heavy shoulder detail.",
    blouse: "Simple, clean choli with minimal shoulder detail",
  },
};

const HEIGHT_TIPS = {
  petite: "As a petite bride (under 5'2\"), choose a slightly higher-waisted skirt, fine or medium-sized motifs, a single tonal border instead of several, and a choli and skirt in close shades to lengthen your line. Avoid very heavy, wide kaam that can overwhelm your frame.",
  tall: "As a tall bride (over 5'7\"), you can carry large motifs, wide borders, double dupattas and dramatic trails. Contrast between choli and skirt looks especially striking on you.",
  average: "Your height suits most proportions — medium-to-large motifs and one or two borders will look balanced.",
  unknown: "",
};

// 8 colours per undertone × depth, each tagged so each event can pick its mood.
const PALETTES: Record<string, Colour[]> = {
  "Warm-l": [
    { name: "Peach Blush", hex: "#F3B8A0", tag: "soft" }, { name: "Coral", hex: "#E8735A", tag: "bright" },
    { name: "Champagne Gold", hex: "#D9B77A", tag: "metal" }, { name: "Emerald", hex: "#1F7A5C", tag: "rich" },
    { name: "Terracotta", hex: "#B9604A", tag: "rich" }, { name: "Warm Ivory", hex: "#F4E9D4", tag: "soft" },
    { name: "Marigold", hex: "#E9A23B", tag: "bright" }, { name: "Tomato Red", hex: "#C8372D", tag: "rich" },
  ],
  "Cool-l": [
    { name: "Rose Pink", hex: "#E58CA5", tag: "bright" }, { name: "Lavender", hex: "#B8A2D6", tag: "soft" },
    { name: "Powder Blue", hex: "#9FBCE0", tag: "soft" }, { name: "Ruby Wine", hex: "#9B1B3D", tag: "rich" },
    { name: "Ice Silver", hex: "#C9CFD8", tag: "metal" }, { name: "Blue-Red", hex: "#B3122E", tag: "rich" },
    { name: "Mint", hex: "#A8D8C4", tag: "bright" }, { name: "Pearl White", hex: "#F3F2F0", tag: "soft" },
  ],
  "Neutral-l": [
    { name: "Dusty Rose", hex: "#D9899A", tag: "soft" }, { name: "Sage", hex: "#9DB49A", tag: "soft" },
    { name: "Mauve", hex: "#B58BA6", tag: "soft" }, { name: "Teal", hex: "#2F7F86", tag: "rich" },
    { name: "Soft Gold", hex: "#D6B16A", tag: "metal" }, { name: "True Red", hex: "#C21F32", tag: "rich" },
    { name: "Jade", hex: "#3FA37A", tag: "bright" }, { name: "Blush", hex: "#F2C4C0", tag: "soft" },
  ],
  "Warm-d": [
    { name: "Burnt Orange", hex: "#D2691E", tag: "bright" }, { name: "Antique Gold", hex: "#C9A24B", tag: "metal" },
    { name: "Mustard", hex: "#D9A400", tag: "bright" }, { name: "Maroon", hex: "#7A1F2B", tag: "rich" },
    { name: "Forest Green", hex: "#1E5B3A", tag: "rich" }, { name: "Rust", hex: "#A4442A", tag: "rich" },
    { name: "Cream", hex: "#F1E4C8", tag: "soft" }, { name: "Peach Gold", hex: "#E6B98A", tag: "soft" },
  ],
  "Cool-d": [
    { name: "Fuchsia", hex: "#C2185B", tag: "bright" }, { name: "Royal Blue", hex: "#274C9C", tag: "rich" },
    { name: "Plum", hex: "#5B2A6E", tag: "rich" }, { name: "Emerald", hex: "#0F7B5F", tag: "rich" },
    { name: "Silver White", hex: "#E6E8EC", tag: "metal" }, { name: "Cranberry", hex: "#9E1030", tag: "rich" },
    { name: "Hot Pink", hex: "#E0457B", tag: "bright" }, { name: "Icy Lilac", hex: "#D7C9EA", tag: "soft" },
  ],
  "Neutral-d": [
    { name: "Crimson", hex: "#B5122E", tag: "rich" }, { name: "Magenta", hex: "#A3256B", tag: "bright" },
    { name: "Teal", hex: "#137C84", tag: "rich" }, { name: "Gold", hex: "#D4A94B", tag: "metal" },
    { name: "Ivory", hex: "#F5EFE0", tag: "soft" }, { name: "Bottle Green", hex: "#0E5C3F", tag: "rich" },
    { name: "Coral Pink", hex: "#E5676F", tag: "bright" }, { name: "Dusty Pink", hex: "#D6A0A6", tag: "soft" },
  ],
};

const METAL: Record<Undertone, { metal: string; avoid: string }> = {
  Warm: { metal: "yellow gold, antique gold and kundan", avoid: "icy blues, stark white and neon shades" },
  Cool: { metal: "silver, white gold, polki with silver base or platinum", avoid: "orange, mustard and muddy browns" },
  Neutral: { metal: "rose gold — yellow gold and silver also both work", avoid: "washed-out beige that matches your skin exactly" },
};

const MAKEUP: Record<Undertone, [string, string, string, string]> = {
  Warm: ["golden or yellow-based foundation", "coral, brick, warm red or terracotta lips", "peach or apricot blush", "bronze, copper and olive eyes"],
  Cool: ["pink or rosy-based foundation", "berry, rose or blue-red lips", "rose-pink blush", "plum, taupe and silver eyes"],
  Neutral: ["beige-neutral foundation", "rosewood, dusty rose or true red lips", "soft rose-peach blush", "champagne, soft brown and mauve eyes"],
};

const EVENT: Record<EventName, { mood: Colour["tag"][]; sleeve: string; fabric: string; vibe: string; jewellery: string; makeup: string }> = {
  Mehndi: { mood: ["bright", "soft"], sleeve: "short, cap or flutter sleeves", fabric: "lightweight cotton-silk, gota patti or crepe", vibe: "playful and colourful", jewellery: "floral or gota jewellery, or light jhumkay and a matha patti", makeup: "dewy, fresh and bright" },
  "Mayun / Haldi": { mood: ["bright", "soft"], sleeve: "short or elbow-length sleeves", fabric: "breathable cotton, lawn or mulmul", vibe: "simple and sunny", jewellery: "fresh-flower jewellery", makeup: "minimal — let your skin glow" },
  Dholki: { mood: ["bright", "rich"], sleeve: "three-quarter sleeves", fabric: "chiffon or khaddi net with light thread work", vibe: "festive and easy to dance in", jewellery: "statement jhumkay and bangles", makeup: "soft glam" },
  Nikah: { mood: ["soft", "metal"], sleeve: "full or three-quarter, modest sleeves", fabric: "organza, chiffon or soft silk in understated tones", vibe: "graceful and serene", jewellery: "delicate jewellery — a fine choker and small jhumkay", makeup: "soft, elegant and natural" },
  Barat: { mood: ["rich", "metal"], sleeve: "three-quarter sleeves, or short with a long dupatta", fabric: "heavy banarasi, velvet or raw silk with zardozi", vibe: "regal and traditional", jewellery: "full bridal set — rani haar, choker, jhoomar and nath", makeup: "full bridal glam with defined eyes" },
  Walima: { mood: ["soft", "metal"], sleeve: "elbow-length or sheer full sleeves", fabric: "net, organza or tissue with delicate thread work", vibe: "soft and luxurious", jewellery: "a statement necklace or polki set", makeup: "luminous, soft glam" },
  Engagement: { mood: ["soft", "bright"], sleeve: "off-shoulder or three-quarter sleeves", fabric: "tissue, net or satin-silk", vibe: "romantic and modern", jewellery: "a sleek necklace or statement earrings", makeup: "romantic, rosy glam" },
  Reception: { mood: ["rich", "bright"], sleeve: "sleeveless, cape or full sheer sleeves", fabric: "velvet, satin or crinoline with sequin work", vibe: "bold and glamorous", jewellery: "diamond-look or statement contemporary jewellery", makeup: "evening glam — bold eyes or a bold lip" },
};

function pickColours(pal: Colour[], mood: Colour["tag"][], offset: number): Colour[] {
  const main = pal.filter((c) => c.tag === mood[0]);
  const a = main[offset % Math.max(1, main.length)] ?? pal[0];
  const b = pal.find((c) => c.tag === mood[1] && c !== a) ?? pal.find((c) => c !== a)!;
  const metal = pal.find((c) => c.tag === "metal")!;
  const c = metal !== a && metal !== b ? metal : pal.find((x) => x !== a && x !== b)!;
  return [a, b, c];
}

export function buildReport(p: CleanProfile): Report {
  const body = BODY[p.bodyKey];
  const name = BODY_NAMES[p.bodyKey];
  const u = p.skin.undertone;
  const pal = PALETTES[`${u}-${p.deep ? "d" : "l"}`];
  const metal = METAL[u];
  const mk = MAKEUP[u];
  const hb = heightBand(p.measurements);
  const events: EventName[] = p.events.length ? p.events : ["Barat", "Walima"];
  const rich = pal.filter((c) => c.tag === "rich").map((c) => c.name);
  const soft = pal.filter((c) => c.tag === "soft").map((c) => c.name);
  const bright = pal.filter((c) => c.tag === "bright").map((c) => c.name);

  const sections: Section[] = [
    {
      title: "Your profile",
      text: `Body type: ${name}. ${body.why}\nBust : Waist : Hip ratio — ${ratioText(p.measurements)}.\nSkin: ${p.skin.depth} with a ${u.toLowerCase()} undertone${p.skin.vein ? ` (wrist veins read as ${p.skin.vein.toLowerCase()})` : ""}.\nStyled for: ${events.join(", ")}.`,
    },
    {
      title: "Your silhouette plan",
      text: `Best silhouette: ${body.outfit}.\nNeckline: ${body.neck}.\nCholi: ${body.blouse}.\n${HEIGHT_TIPS[hb]}`.trim(),
    },
    {
      title: "Your colour plan",
      text: `Your richest, most regal shades: ${rich.join(", ")}.\nYour soft, elegant shades: ${soft.join(", ")}.\nYour fun, bright shades: ${bright.join(", ")}.\n${p.deep ? "Rich, saturated shades glow on your depth of skin — avoid anything washed out or chalky." : "Soft to medium intensities flatter you most — very heavy, dark shades can overpower your face, so keep them for borders and accents."}\nSkip: ${metal.avoid}.`,
    },
    {
      title: "Fabric & embroidery",
      text: `Best fabrics for your shape: ${body.fabric}.\nWork placement: ${body.work}`,
    },
    { title: "Dupatta styling", text: `${body.dupatta}. For events with heavy dupattas, ask your designer for a lighter net base so the drape sits close to the body.` },
    { title: "Jewellery", text: `Your metal: ${metal.metal}. Choose the necklace shape to echo your neckline (${body.neck.toLowerCase()}).` },
    {
      title: "Your makeup palette",
      text: `Base: ${mk[0]}.\nLips: ${mk[1]}.\nCheeks: ${mk[2]}.\nEyes: ${mk[3]}.\nShow your makeup artist this report and do a trial in daylight.`,
    },
    { title: "What to avoid", text: `Silhouette: ${body.avoid}.\nColours: ${metal.avoid}.` },
    {
      title: "Your bridal checklist",
      text: "1. Share this report with your designer before the first sitting.\n2. Check every fabric swatch against your face in natural daylight.\n3. Ask for a trial fitting at least 3 weeks before the first event.\n4. Book a makeup trial with the outfit colours in hand.\n5. Plan one comfortable look for the event where you'll dance the most.",
    },
  ];

  const looks: Look[] = events.map((ev, i) => {
    const e = EVENT[ev];
    const cols = pickColours(pal, e.mood, i);
    return {
      event: ev,
      colours: cols,
      text: `Vibe: ${e.vibe}.\nOutfit: ${body.outfit.split(",")[0].toLowerCase().replace(/^./, (c) => c.toUpperCase())} in ${cols[0].name}, with ${cols[1].name} contrast and ${cols[2].name} accents.\nSleeves: ${e.sleeve}.\nFabric: ${e.fabric}.\nJewellery: ${e.jewellery}, in ${metal.metal.split(",")[0]}.\nMakeup: ${e.makeup}, with ${mk[1].split(",")[0]} lips.`,
    };
  });

  return {
    headline: `The ${u} ${name} Bride`,
    bodyName: name,
    undertone: u,
    depth: p.skin.depth,
    skinHex: p.skin.hex,
    palette: pal,
    sections,
    looks,
  };
}

/** The free preview shown before payment: no recommendations, just the reveal. */
export function freePreview(p: CleanProfile) {
  return {
    bodyName: BODY_NAMES[p.bodyKey],
    bodySummary: BODY_SUMMARY[p.bodyKey],
    undertone: p.skin.undertone,
    depth: p.skin.depth,
    skinHex: p.skin.hex,
  };
}
