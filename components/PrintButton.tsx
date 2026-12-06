"use client";
import { useEffect, useState } from "react";

// Download the report as a PDF file. Instagram/Facebook in-app browsers often
// block downloads, so there we also offer to open the PDF directly.
export default function PdfButton({ href }: { href: string }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => { setInApp(/Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent)); }, []);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      <a className="btn btn-primary btn-big" href={href} download>Download my PDF</a>
      <a className="muted" href={`${href}&view=1`} target="_blank" rel="noopener">Open the PDF instead</a>
      {inApp && (
        <div className="hint">Inside Instagram? If the download doesn&apos;t start, tap <b>⋯</b> (top right) → <b>Open in browser</b>, then tap Download again.</div>
      )}
    </div>
  );
}
