import "server-only";
// The paid recommendation engine. Server-only: none of this text is ever
// shipped to the browser until an order is paid.
import { BODY_NAMES, BODY_SHORT, BODY_SUMMARY, DESIGNER_TERM, buildBand, heightBand, heightText, type BodyKey, type Build, type HeightBand } from "./body";
import { GLOW, UNDERTONE_LINE, type Undertone } from "./skin";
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

const BODY: Record<BodyKey, { why: string; outfit: string; neck: string; fabric: string; dupatta: string; skip: string; work: string; blouse: string }> = {
  hourglass: {
    why: "Your bust and hips are beautifully in proportion, with a naturally defined waist. Styles that follow your natural lines will look effortless on you.",
    outfit: "Fitted-bodice lehenga with a fit-and-flare or mermaid skirt, or a nipped-waist anarkali / peshwas",
    neck: "Sweetheart, V-neck or square neckline",
    fabric: "Raw silk, velvet, satin-silk and fine zardozi on net",
    dupatta: "A light single-shoulder drape that keeps your waistline visible",
    skip: "Boxy cuts and very full, layered skirts that hide your lovely waist",
    work: "Spread embroidery evenly so your waist stays the focal point; an embellished waistband frames it beautifully.",
    blouse: "Choli ending at the natural waist, fitted through the bust",
  },
  pear: {
    why: "You have a softly defined waist and lovely curves through the hips, with delicate shoulders. Drawing the eye up to your face and shoulders, while the skirt flows freely, creates a beautifully balanced look.",
    outfit: "A-line lehenga with a flowing skirt and a richly embroidered, structured choli",
    neck: "Boat, off-shoulder or a richly worked neckline that frames your shoulders",
    fabric: "Georgette, crepe-silk or soft organza for the skirt, with the richer work on the choli",
    dupatta: "Pinned over both shoulders, with some volume above the waist",
    skip: "Stiff, heavily worked skirts and wide horizontal borders at hip level",
    work: "Let the heavy zardozi, sequins and stones live on the choli and neckline; keep the skirt border lighter and tonal.",
    blouse: "Structured choli with detailed shoulders or statement sleeves",
  },
  apple: {
    why: "You have a gracious upper body, often with slender arms and legs. Long, flowing vertical lines and beautiful necklines are your signature — they look stunning on you.",
    outfit: "Floor-length anarkali or peshwas with an empire line, or a flowing lehenga with a longer choli or short kurti",
    neck: "Deep V or U neckline to create a long, elegant line",
    fabric: "Chiffon, georgette, soft crepe and lightweight banarasi that drape gracefully",
    dupatta: "A long vertical drape from one shoulder that adds length",
    skip: "Clingy fabrics, very short cholis and wide belts at the waist",
    work: "Use vertical lines — long panels, vertical embroidery and a flowing skirt — with the richest work at the neckline and hem.",
    blouse: "Longer choli or short kurti that flows past the waist",
  },
  rectangle: {
    why: "Your shoulders, waist and hips flow in a sleek, even line — a model-like frame that carries volume, layers and texture beautifully.",
    outfit: "Layered or tiered lehenga, a peplum choli, or a voluminous can-can skirt",
    neck: "Sweetheart, halter or structured neckline",
    fabric: "Organza, tissue, brocade and layered net",
    dupatta: "A pleated drape across the body for dimension",
    skip: "Straight column cuts with no detail at the waist",
    work: "Add dimension with layered borders, scalloped hems and embroidery at the bust and hips to create soft curves.",
    blouse: "Peplum or belted choli that shapes the waist",
  },
  inverted: {
    why: "You have beautifully defined shoulders and slender hips — a naturally poised frame. Adding flow and volume below the waist creates a gorgeous balance.",
    outfit: "Full-flare lehenga or gharara with volume at the hips and a clean, elegant choli",
    neck: "Simple V or scoop neckline",
    fabric: "Banarasi, brocade or raw silk for the skirt, with a light chiffon or net choli",
    dupatta: "Light, draped low towards the hip",
    skip: "Puff sleeves, boat necks and heavy shoulder embellishment",
    work: "Put the statement work on the skirt and hem, and keep the choli refined and minimal at the shoulders.",
    blouse: "Clean, simple choli with minimal shoulder detail",
  },
};

// Height × silhouette: the same silhouette needs different proportions at 4'11" and 5'9".
const HEIGHT: Record<BodyKey, Record<HeightBand, string>> = {
  hourglass: {
    petite: "At your height, a fishtail or mermaid that starts at the knee (not mid-thigh) keeps you looking tall. Keep motifs fine to medium, choose a choli and skirt in close shades, and skip a long trail.",
    average: "Fit-and-flare or a softly flared mermaid will both be in proportion; medium motifs and one or two borders look balanced.",
    tall: "You can carry a dramatic mermaid with a long trail, large motifs and a double dupatta — your height makes statement pieces look effortless.",
  },
  pear: {
    petite: "Choose a slightly high-waisted A-line skirt with a fluid fall rather than lots of can-can volume, and a choli that sits right at your natural waist. Fine, vertical skirt motifs add height.",
    average: "A classic A-line with a moderate flare is perfect; a richly worked choli with a lighter, flowing skirt keeps everything balanced.",
    tall: "A sweeping A-line or a sharara with a long kurti looks regal on you. You can carry a wider hem border — keep it at the very bottom, well below the hips.",
  },
  apple: {
    petite: "A floor-length anarkali in one colour (or close shades) creates a long, unbroken line. Choose fine motifs and a slim vertical border, and skip very full ghera that can overwhelm your frame.",
    average: "An empire-line anarkali or a lehenga with a longer choli works beautifully; vertical panels and a deep neckline add elegant length.",
    tall: "A long jacket-style peshwas, front-open kurta over a lehenga, or a cape choli looks stunning on your tall frame.",
  },
  rectangle: {
    petite: "Use one or two soft tiers rather than many, a peplum that ends at the hip bone, and medium motifs. A slightly cropped choli with a high-waisted skirt adds height.",
    average: "Layered or tiered skirts and a peplum or belted choli add gorgeous curves; medium-to-large motifs suit you.",
    tall: "You can carry maximum volume — multi-tiered lehengas, heavy can-can, long trails and bold, large-scale motifs.",
  },
  inverted: {
    petite: "Choose an A-line flare over a very heavy gharara, keep the choli minimal, and place the skirt work low (at the hem). A choli and skirt in the same shade lengthens your frame.",
    average: "A full-flare lehenga or gharara with a clean choli is ideal; let the skirt carry the drama.",
    tall: "A dramatic gharara or a lehenga with a very wide ghera and a long trail looks magnificent on you.",
  },
};

// Frame (from height + weight, never shown as a number): tunes fabric weight,
// motif scale and volume for the same silhouette.
const FRAME: Record<BodyKey, Record<Exclude<Build, "unknown">, string>> = {
  hourglass: {
    slender: "On your slender frame, structured fabrics like raw silk and tissue add lovely shape; a corset-style choli enhances your waist.",
    medium: "Most fabrics suit you — let the fit at the waist do the work.",
    full: "Fluid, medium-weight fabrics (crepe-silk, georgette, soft velvet) that skim your curves will look more luxurious than stiff, heavy ones; a well-tailored, structured choli gives beautiful support.",
  },
  pear: {
    slender: "You can add a little more flare and a can-can layer to the skirt for a romantic shape.",
    medium: "A moderate flare and soft-but-structured fabrics keep your shape graceful.",
    full: "Choose skirts in fluid georgette or crepe that fall straight from the waist rather than standing out, with the structure and shine kept on the choli.",
  },
  apple: {
    slender: "You can wear a little more structure through the bodice and some flare below the bust.",
    medium: "Soft structure through the bodice and fluid fabric below works beautifully.",
    full: "Soft, fluid fabrics with a gentle structure at the bust and a smooth (not gathered) fall from under the bust will look most elegant; long sheer sleeves are a lovely choice.",
  },
  rectangle: {
    slender: "Volume is your friend — layers of organza, tissue and net and stiffer brocades all look wonderful.",
    medium: "Mix one structured fabric with one fluid one for gentle dimension.",
    full: "Choose a peplum or angrakha-style wrap choli for definition, and soft layers rather than very stiff can-can.",
  },
  inverted: {
    slender: "Fuller, stiffer skirts in brocade or tissue balance your shoulders beautifully.",
    medium: "A full skirt in medium-weight silk or banarasi creates perfect balance.",
    full: "A flowing gharara or soft A-line in medium-weight silk, with a clean V-neck choli in a fluid fabric, looks elegant and balanced.",
  },
};

const MOTIF: Record<HeightBand, string> = {
  petite: "fine to medium motifs, vertical placement",
  average: "medium motifs, one or two borders",
  tall: "large, bold motifs and wide borders",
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
  const build = buildBand(p.measurements);
  const frameTip = build === "unknown" ? "" : FRAME[p.bodyKey][build];
  const events: EventName[] = p.events.length ? p.events : ["Barat", "Walima"];
  const rich = pal.filter((c) => c.tag === "rich").map((c) => c.name);
  const soft = pal.filter((c) => c.tag === "soft").map((c) => c.name);
  const bright = pal.filter((c) => c.tag === "bright").map((c) => c.name);

  const sections: Section[] = [
    {
      title: "Your profile",
      text: `Silhouette: ${name}. ${body.why}\nHeight: ${heightText(p.measurements)}.\nSkin: ${p.skin.depth}, ${GLOW[u].toLowerCase()} (${u.toLowerCase()} undertone). ${UNDERTONE_LINE[u]}\nStyled for: ${events.join(", ")}.\nFor your designer: tailors often call this silhouette “${DESIGNER_TERM[p.bodyKey]}”.`,
    },
    {
      title: "Your silhouette plan",
      text: `Most flattering outfit: ${body.outfit}.\nNeckline: ${body.neck}.\nCholi: ${body.blouse}.`,
    },
    {
      title: "Proportions for your height & frame",
      text: [HEIGHT[p.bodyKey][hb], frameTip, `Embroidery scale for you: ${MOTIF[hb]}.`].filter(Boolean).join("\n"),
    },
    {
      title: "Your colour plan",
      text: `Your richest, most regal shades: ${rich.join(", ")}.\nYour soft, elegant shades: ${soft.join(", ")}.\nYour joyful, bright shades: ${bright.join(", ")}.\n${p.deep ? "Rich, saturated shades make your skin glow — very pale, chalky pastels can look flat beside you." : "Soft to medium intensities flatter you most — keep the very darkest shades for borders and accents near the hem."}\nLess flattering near your face: ${metal.avoid}.`,
    },
    {
      title: "Fabric & embroidery",
      text: `Best fabrics for your silhouette: ${body.fabric}.\nWork placement: ${body.work}`,
    },
    { title: "Dupatta styling", text: `${body.dupatta}. ${hb === "petite" ? "Choose a lighter net dupatta with a slim border so it doesn't overwhelm your frame." : hb === "tall" ? "You can carry a double dupatta — one on the head, one draped across the body." : "For heavy dupattas, ask your designer for a lighter net base so the drape sits close to the body."}` },
    { title: "Jewellery", text: `Your metal: ${metal.metal}. Echo your neckline with your necklace shape (${body.neck.toLowerCase()}).${hb === "petite" ? " Choose one statement piece — a layered necklace or a large jhoomar, not both." : hb === "tall" ? " You can wear layered necklaces, a large jhoomar and long earrings together beautifully." : ""}` },
    {
      title: "Your makeup palette",
      text: `Base: ${mk[0]}.\nLips: ${mk[1]}.\nCheeks: ${mk[2]}.\nEyes: ${mk[3]}.\nShow your makeup artist this report and do a trial in daylight.`,
    },
    { title: "Styles to skip", text: `Silhouette: ${body.skip}.\nColours near your face: ${metal.avoid}.` },
    {
      title: "Your bridal checklist",
      text: "1. Share this report with your designer before the first sitting.\n2. Check every fabric swatch against your face in natural daylight.\n3. Ask for a trial fitting at least 3 weeks before your first event.\n4. Book a makeup trial with your outfit colours in hand.\n5. Plan one comfortable look for the event where you'll dance the most.",
    },
  ];

  const lengthNote: Record<HeightBand, string> = {
    petite: "Keep the hem just touching the floor, with no long trail.",
    average: "A floor-length hem with a short trail looks graceful.",
    tall: "A long trail or extra-wide ghera will look magnificent.",
  };
  const looks: Look[] = events.map((ev, i) => {
    const e = EVENT[ev];
    const cols = pickColours(pal, e.mood, i);
    const outfit = body.outfit.split(",")[0];
    return {
      event: ev,
      colours: cols,
      text: `Vibe: ${e.vibe}.\nOutfit: ${outfit.charAt(0).toUpperCase() + outfit.slice(1).toLowerCase()} in ${cols[0].name}, with ${cols[1].name} contrast and ${cols[2].name} accents.\nSleeves: ${e.sleeve}.\nFabric: ${e.fabric}.\nFit for your height: ${lengthNote[hb]}\nJewellery: ${e.jewellery}, in ${metal.metal.split(",")[0]}.\nMakeup: ${e.makeup}, with ${mk[1].split(",")[0]} lips.`,
    };
  });

  return {
    headline: `${BODY_SHORT[p.bodyKey]} Silhouette, ${GLOW[u]}`,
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
    headline: `${BODY_SHORT[p.bodyKey]} Silhouette, ${GLOW[p.skin.undertone]}`,
    bodyName: BODY_NAMES[p.bodyKey],
    bodySummary: BODY_SUMMARY[p.bodyKey],
    undertone: p.skin.undertone,
    depth: p.skin.depth,
    skinHex: p.skin.hex,
  };
}
