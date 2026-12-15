import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";
import { FREE_PILOT } from "@/lib/profile";

export const metadata = { title: `Terms of service — ${BUSINESS_NAME}` };

export default function Terms() {
  return (
    <Legal title="Terms of service">
      <p>Using {BUSINESS_NAME} means you accept these terms.</p>
      <h2>The service</h2>
      <p>{BUSINESS_NAME} provides a silhouette and skin-tone result and a Personal Style Report with bridal styling recommendations: outfits, colours, fabrics, jewellery, makeup and looks for each event.</p>
      <h2>Styling guidance</h2>
      <p>Your report is personal styling advice based on the information and photo you provide. It is not medical, health or tailoring advice. Skin-tone readings depend on lighting and camera; recommendations are guidance, not guarantees.</p>
      <h2>Price and payment</h2>
      <ul>
        {FREE_PILOT && <li>During the pilot, reports are free and limited to 3 per hour per person.</li>}
        <li>Prices are in Pakistani Rupees (PKR). The amount due is shown before payment.</li>
        <li>Paid reports unlock once payment is confirmed.</li>
        <li>Follower discount codes are for Instagram followers and may be withdrawn at any time.</li>
      </ul>
      <h2>Delivery</h2>
      <p>Your report is delivered through your private report link, with a downloadable PDF. Save your PDF for your records.</p>
      <h2>Refunds</h2>
      <p>Refunds are governed by our <Link href="/refund-policy">refund policy</Link>.</p>
      <h2>Personal use</h2>
      <p>Your report is for your personal use and may not be resold or republished. The design, wording and content of the site and reports belong to {BUSINESS_NAME}.</p>
      <h2>Fair use</h2>
      <p>Misuse of the site, false payment details or attempts to access other people&apos;s reports result in cancellation of the order.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, our total liability for any order is limited to the amount paid for it.</p>
      <h2>Changes and governing law</h2>
      <p>These terms may be updated; the version on this page applies to new orders. These terms are governed by the laws of Pakistan.</p>
      <h2>Contact</h2>
      <p>For questions, <Link href="/contact">contact us</Link>.</p>
    </Legal>
  );
}
