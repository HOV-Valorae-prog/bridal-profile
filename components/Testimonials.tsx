"use client";
// Continuously scrolling strip of bride feedback, shown in the footer of every page.
// Shows only feedback the admin approved; hidden when there is none yet.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface Item { id: string; name: string; rating: number | null; message: string }

export default function Testimonials() {
  const path = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    fetch("/api/testimonials", { cache: "no-store" }).then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => {});
  }, []);
  if (path?.startsWith("/admin") || items.length === 0) return null;

  // Repeat short lists so the strip is always full, then duplicate for a seamless loop.
  const base = items.length < 4 ? Array.from({ length: Math.ceil(4 / items.length) }, () => items).flat() : items;
  const loop = [...base, ...base];
  const secs = Math.max(30, base.length * 9);

  return (
    <section className="tm no-print" aria-label="What brides say">
      <div className="tm-title">What brides say</div>
      <div className="tm-viewport">
        <div className="tm-track" style={{ animationDuration: `${secs}s` }}>
          {loop.map((t, i) => (
            <figure className="tm-card" key={`${t.id}-${i}`} aria-hidden={i >= base.length}>
              {t.rating ? <div className="tm-hearts" aria-label={`${t.rating} out of 5`}>{"♥".repeat(t.rating)}</div> : null}
              <blockquote>“{t.message}”</blockquote>
              <figcaption>— {t.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
