import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";
import { FREE_PILOT } from "@/lib/profile";

export const metadata = { title: `Refund policy — ${BUSINESS_NAME}` };

export default function Refund() {
  return (
    <Legal title="Refund policy">
      {FREE_PILOT && <p><b>Pilot period:</b> reports are currently free. No payment is taken, so no refund applies. The terms below apply once paid reports begin.</p>}
      <p>The Personal Style Report is a personalised digital product, delivered as an on-screen report and a downloadable PDF once payment is confirmed.</p>
      <h2>Eligible refunds</h2>
      <ul>
        <li><b>Report not delivered:</b> if your report is not unlocked within 24 hours of payment, you receive a full refund or immediate delivery, at your choice.</li>
        <li><b>Duplicate charge:</b> any extra payment for the same order is refunded in full.</li>
        <li><b>Technical fault:</b> if your report or PDF cannot be opened or is incomplete and the fault is not resolved, you receive a full refund.</li>
      </ul>
      <h2>Non-refundable</h2>
      <ul>
        <li>A delivered report that has been opened or downloaded is not refundable for a change of mind, as it is created for you personally.</li>
        <li>Results are based on the measurements and photo you provide. If any detail was entered incorrectly, contact us and we will regenerate your report.</li>
      </ul>
      <h2>How to request a refund</h2>
      <p>Submit your request within 7 days of payment through the <Link href="/contact">contact page</Link>, with your order reference (BP-…) and the email or WhatsApp number used.</p>
      <p>Approved refunds are returned to the original payment method (card, wallet or bank account) within 7–10 working days, subject to your bank or wallet provider.</p>
      <h2>Discount codes</h2>
      <p>Follower discount codes apply at checkout only. They cannot be added after payment or exchanged for cash.</p>
    </Legal>
  );
}
