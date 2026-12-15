// Simple line icons (stroke = currentColor) so they pick up the mocha / sienna palette.
import type { ReactNode } from "react";

const P: Record<string, ReactNode> = {
  ruler: <><rect x="3" y="8" width="18" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3M19 8v2" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-.9 1.2-1.8-.5-1 .1-2.2 1.3-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="14.5" cy="7" r="1" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  sparkle: <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  bangle: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="4.5" /><path d="M4 4l16 16" /></>,
  hand: <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6.5 7-2.5 0-4-1.2-5.3-3.2L3.5 13.5a1.5 1.5 0 0 1 2.5-1.6L8 14.5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  dress: <path d="M9 3h6l-1 4 4 13H6l4-13Z M10 7h4" />,
  height: <><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" /></>,
  fabric: <><path d="M4 6c3-2 5 2 8 0s5-2 8 0v12c-3-2-5 2-8 0s-5-2-8 0Z" /><path d="M4 12c3-2 5 2 8 0s5-2 8 0" /></>,
  veil: <path d="M12 3c-4 0-7 3-7 7v11h14V10c0-4-3-7-7-7Zm0 0v18M8 21c0-6 2-9 4-11M16 21c0-6-2-9-4-11" />,
  gem: <><path d="M6 4h12l3 5-9 11L3 9Z" /><path d="M3 9h18M9 4l3 16 3-16" /></>,
  lips: <><path d="M3 12c3-4 5-5 6.5-4 1 .6 1.8.6 2.5 0 .7.6 1.5.6 2.5 0C16 7 18 8 21 12c-3 4-6 5-9 5s-6-1-9-5Z" /><path d="M3 12h18" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" /></>,
  pdf: <><path d="M6 3h8l4 4v14H6Z" /><path d="M14 3v4h4M9 13h6M9 17h4" /></>,
  ban: <><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></>,
  // events
  leaf: <><path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14Z" /><path d="M5 19 14 10" /></>,
  flower: <><circle cx="12" cy="12" r="2.5" /><path d="M12 9.5C10 6 10 3.5 12 3c2 .5 2 3 0 6.5ZM12 14.5c2 3.5 2 6 0 6.5-2-.5-2-3 0-6.5ZM9.5 12C6 14 3.5 14 3 12c.5-2 3-2 6.5 0ZM14.5 12c3.5-2 6-2 6.5 0-.5 2-3 2-6.5 0Z" /></>,
  rings: <><circle cx="9" cy="14" r="5" /><circle cx="15" cy="14" r="5" /><path d="M7.5 6.5 9 4l1.5 2.5" /></>,
  crown: <><path d="M4 18h16l1-10-5 4-4-7-4 7-5-4Z" /></>,
  moon: <><path d="M19 15A8 8 0 1 1 9 5a6.5 6.5 0 0 0 10 10Z" /><path d="M17 4v3M15.5 5.5h3" /></>,
  ring: <><circle cx="12" cy="15" r="6" /><path d="M9 6l3-3 3 3-3 3Z" /></>,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" />,
  drum: <><ellipse cx="12" cy="8" rx="8" ry="3" /><path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8M4 8l16 8M20 8 4 16" /></>,
};

export type IconName = keyof typeof P;

export default function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {P[name] ?? P.sparkle}
    </svg>
  );
}

export const EVENT_ICON: Record<string, string> = {
  Mehndi: "leaf", "Mayun / Haldi": "flower", Nikah: "rings", Barat: "crown",
  Walima: "moon", Engagement: "ring", Reception: "star", Dholki: "drum",
};

export const SECTION_ICON: Record<string, string> = {
  "Your profile": "sparkle", "Your silhouette plan": "dress", "Proportions for your height & frame": "height",
  "Your colour plan": "palette", "Fabric & embroidery": "fabric", "Dupatta styling": "veil", Jewellery: "gem",
  "Your makeup palette": "lips", "Styles to skip": "ban", "Your bridal checklist": "list",
};
