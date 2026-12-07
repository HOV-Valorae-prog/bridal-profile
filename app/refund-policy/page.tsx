import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";

export const metadata = { title: `Refund policy — ${BUSINESS_NAME}` };

export default function Refund() {
  return (
    <Legal title="Refund policy">
      <p>Your Personal Style Report is a digital product, created for you and delivered instantly as an on-screen report and a downloadable PDF as soon as your payment is confirmed.</p>
      <h2>When you can get a refund</h2>
      <ul>
        <li><b>Report not delivered:</b> if you paid but your report did not unlock within 24 hours, you get a full refund (or we deliver it right away — your choice).</li>
        <li><b>Charged twice:</b> if you were charged more than once for the same order, the extra payment is refunded in full.</li>
        <li><b>Technical problem:</b> if your report or PDF can&apos;t be opened or is incomplete and we can&apos;t fix it, you get a full refund.</li>
      </ul>
      <h2>When refunds don&apos;t apply</h2>
      <ul>
        <li>Once your report has been delivered and opened or downloaded, we can&apos;t refund it for a change of mind, because it is a personalised digital product.</li>
        <li>Results depend on the measurements and photo you provide. If something was entered incorrectly, contact us and we&apos;ll help — we can usually regenerate your report.</li>
      </ul>
      <h2>How to ask for a refund</h2>
      <p>Contact us within 7 days of your payment through our <Link href="/contact">contact page</Link>, with your order reference (BP-…) and the email or WhatsApp number you used.</p>
      <p>Approved refunds go back to your original payment method (card, wallet or bank account) within 7–10 working days. The exact timing depends on your bank or wallet provider.</p>
      <h2>Discounts</h2>
      <p>Follower discount codes apply only at checkout and can&apos;t be added to an order after payment or exchanged for cash.</p>
    </Legal>
  );
}
