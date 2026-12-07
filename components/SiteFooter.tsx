import Link from "next/link";
import { BUSINESS_NAME } from "@/lib/business";

export default function SiteFooter() {
  return (
    <footer className="site-footer no-print">
      <Link href="/contact">Contact us</Link>
      <Link href="/refund-policy">Refund policy</Link>
      <Link href="/privacy">Privacy policy</Link>
      <Link href="/terms">Terms</Link>
      <span className="muted">© {new Date().getFullYear()} {BUSINESS_NAME}</span>
    </footer>
  );
}
