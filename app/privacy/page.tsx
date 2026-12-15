import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";

export const metadata = { title: `Privacy policy — ${BUSINESS_NAME}` };

export default function Privacy() {
  return (
    <Legal title="Privacy policy">
      <p>This policy sets out what {BUSINESS_NAME} collects, why, and the choices you have.</p>
      <h2>Your photo</h2>
      <p>Your photo or live camera scan is analysed on your own device to read your skin tone. It is not uploaded to or stored on our servers. Only the result (undertone and depth) is used in your report.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>When you request a report:</b> your name, email and WhatsApp number, your measurements and height, your weight if entered, your skin-tone result and the events you selected.</li>
        <li><b>Payment (when paid reports apply):</b> the amount, payment method, transaction reference and payment status. Card and wallet details are handled by the payment provider; we do not receive or store card numbers or PINs.</li>
        <li><b>Feedback and messages</b> you send through the site.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To create and deliver your Personal Style Report.</li>
        <li>To confirm payments, support your order and process refunds.</li>
        <li>To reply to your messages and improve the service.</li>
      </ul>
      <p>We do not sell or rent your information. We send marketing messages only when you ask for them.</p>
      <h2>Who we share it with</h2>
      <p>Only the providers required to run the site: hosting, database, payment and email providers. They use your information solely to provide their service to us.</p>
      <h2>On your device</h2>
      <p>The calculator saves your progress in your browser. It stays on your device until you request a report. &quot;Start over&quot; or clearing your browser data removes it. We use no advertising trackers.</p>
      <h2>Retention</h2>
      <p>Order details are kept for as long as needed to provide your report, support you and maintain payment records. You may request deletion at any time.</p>
      <h2>Your rights</h2>
      <p>To access, correct or delete your information, <Link href="/contact">contact us</Link> with your order reference.</p>
      <h2>Your private report link</h2>
      <p>Your report is reached through a private link. Anyone holding the link can open the report; keep it to yourself.</p>
    </Legal>
  );
}
