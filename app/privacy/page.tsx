import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";

export const metadata = { title: `Privacy policy — ${BUSINESS_NAME}` };

export default function Privacy() {
  return (
    <Legal title="Privacy policy">
      <p>Your privacy matters to us. This policy explains what we collect when you use {BUSINESS_NAME}, why, and the choices you have.</p>
      <h2>Your photo</h2>
      <p>Your photo or live camera scan is analysed <b>on your own device</b> to read your skin tone. It is never uploaded to our servers or stored by us. Only the result (for example your undertone and depth) is used in your report.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>When you order:</b> your name, email and WhatsApp number, your measurements and height, your weight if you chose to enter it, your skin-tone result and the events you selected.</li>
        <li><b>Payment:</b> the amount, payment method, transaction reference and payment status. Card and wallet details are handled by our payment provider; we never see or store your card number or PIN.</li>
        <li><b>Feedback and messages</b> you send us through the site.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To create and deliver your Personal Style Report.</li>
        <li>To confirm your payment, help with your order and handle refunds.</li>
        <li>To reply to your messages and improve our service.</li>
      </ul>
      <p>We do not sell or rent your information, and we don&apos;t send you marketing messages unless you ask us to.</p>
      <h2>Who we share it with</h2>
      <p>Only the service providers needed to run the site: our hosting and database providers, our payment provider, and (if used) our email provider. They may only use your information to provide their service to us.</p>
      <h2>On your device</h2>
      <p>The calculator saves your progress in your browser so you don&apos;t lose your answers. It is not shared with us until you place an order. You can clear it anytime with &quot;Start over&quot; or by clearing your browser data. We don&apos;t use advertising trackers.</p>
      <h2>How long we keep it</h2>
      <p>We keep order details for as long as needed to provide your report, support you and keep proper payment records. You can ask us to delete your information at any time.</p>
      <h2>Your choices</h2>
      <p>To see, correct or delete your information, <Link href="/contact">contact us</Link> with your order reference.</p>
      <h2>Your private report link</h2>
      <p>Your report has a private link. Anyone with that link can open the report, so please keep it to yourself.</p>
    </Legal>
  );
}
