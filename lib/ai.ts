import "server-only";
// Optional: rewrites the rule-based report in a warm, personal voice with
// Claude. If ANTHROPIC_API_KEY is not set, or anything fails, the original
// report is used unchanged — the customer always gets a report.
import Anthropic from "@anthropic-ai/sdk";
import type { Report } from "./engine";

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["headline", "sections", "looks"],
  properties: {
    headline: { type: "string" },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "text"],
        properties: { title: { type: "string" }, text: { type: "string" } },
      },
    },
    looks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["event", "text"],
        properties: { event: { type: "string" }, text: { type: "string" } },
      },
    },
  },
} as const;

const SYSTEM = `You are a warm, expert South Asian (Pakistani) bridal stylist writing a client's paid personal style report.
You receive a draft report as JSON. Rewrite every text field so it reads as personal advice written for this bride:
- Keep every recommendation, colour name, fabric, silhouette and "skip" item from the draft. Do not add colours or claims that contradict it.
- Address her as "you". Elegant, encouraging, specific; no filler, no emojis, no medical or weight comments.
- Plain text only (no markdown). Use line breaks between points. Each section 60–140 words; each event look 50–110 words.
- Keep the same section titles, the same order, and the same event names.
- headline: a short, flattering title for her look (max 8 words).
Language rules (very important):
- Use the silhouette name exactly as given (e.g. "Pear Silhouette"). Describe her body only neutrally, in terms of proportion; never comment on how attractive her body or any body part is (no "curves", "slender", "flattering figure").
- Never mention weight, size, BMI, "flaws", "problem areas", "hiding" or "slimming". Talk about balance, proportion, flow and what makes her look radiant.
- Frame every "skip" as a gentle styling preference, never as a criticism of her body.
- Never imply lighter skin is better; celebrate every skin depth equally.`;

export async function personalise(report: Report, firstName: string): Promise<Report> {
  if (!process.env.ANTHROPIC_API_KEY) return report;
  try {
    const client = new Anthropic({ timeout: 90_000, maxRetries: 1 });
    const draft = {
      bride: firstName,
      silhouette: report.bodyName,
      skin: `${report.depth}, ${report.undertone} undertone`,
      headline: report.headline,
      sections: report.sections,
      looks: report.looks.map((l) => ({ event: l.event, text: l.text })),
    };
    const res = await client.beta.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(draft) }],
    });
    if (res.stop_reason !== "end_turn") return report;
    const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const out = JSON.parse(text) as { headline: string; sections: { title: string; text: string }[]; looks: { event: string; text: string }[] };
    // Only accept the rewrite if the structure matches exactly.
    if (out.sections.length !== report.sections.length || out.looks.length !== report.looks.length) return report;
    return {
      ...report,
      headline: out.headline?.trim() || report.headline,
      sections: report.sections.map((s, i) => ({ title: s.title, text: out.sections[i].text.trim() || s.text })),
      looks: report.looks.map((l, i) => ({ ...l, text: out.looks[i].text.trim() || l.text })),
      aiWritten: true,
    };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error("AI personalise failed", e.status, e.message);
    else console.error("AI personalise failed", e);
    return report;
  }
}
