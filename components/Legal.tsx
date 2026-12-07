import Link from "next/link";
import { BUSINESS_NAME, POLICY_UPDATED } from "@/lib/business";

export default function Legal({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <Link className="muted" href="/">← Back to the calculator</Link>
      <h1 style={{ fontSize: "clamp(28px,6vw,40px)" }}>{title}</h1>
      <div className="card legal">
        <p className="muted">{BUSINESS_NAME} · Last updated {POLICY_UPDATED}</p>
        {children}
      </div>
    </div>
  );
}
