import Link from "next/link";
import Legal from "@/components/Legal";
import { BUSINESS_NAME } from "@/lib/business";

export const metadata = { title: `Terms of service — ${BUSINESS_NAME}` };

export default function Terms() {
  return (
    <Legal title="Terms of service">
      <p>By using {BUSINESS_NAME} you agree to these terms.</p>
      <h2>The service</h2>
      <p>{BUSINESS_NAME} gives you a free silhouette and skin-tone result, and a paid Personal Style Report with bridal styling suggestions: outfits, colours, fabrics, jewellery, makeup and looks for your events.</p>
      <h2>Styling guidance only</h2>
      <p>Your report is personal styling advice based on the information and photo you provide. It is not medical, health or professional tailoring advice. Skin-tone readings depend on your lighting and camera, and results are suggestions to inspire you, not guarantees.</p>
      <h2>Price and payment</h2>
      <ul>
        <li>Prices are in Pakistani Rupees (PKR) and the amount you pay is shown before you pay.</li>
        <li>Your report unlocks once your payment is confirmed.</li>
        <li>Follower discount codes are for our Instagram followers and can be withdrawn at any time.</li>
      </ul>
      <h2>Delivery</h2>
      <p>Your report is delivered online through your private report link, where you can download it as a PDF. Please save your PDF.</p>
      <h2>Refunds</h2>
      <p>See our <Link href="/refund-policy">refund policy</Link>.</p>
      <h2>Your report is for you</h2>
      <p>Your report is for your personal use. Please don&apos;t resell or republish it. The design, wording and content of the site and reports belong to {BUSINESS_NAME}.</p>
      <h2>Fair use</h2>
      <p>Please don&apos;t misuse the site, submit false payment details or try to access other people&apos;s reports. We may cancel orders that do.</p>
      <h2>Liability</h2>
      <p>To the extent the law allows, our total liability for any order is limited to the amount you paid for it.</p>
      <h2>Changes and law</h2>
      <p>We may update these terms; the version on this page applies to new orders. These terms are governed by the laws of Pakistan.</p>
      <h2>Contact</h2>
      <p>Questions? <Link href="/contact">Contact us</Link>.</p>
    </Legal>
  );
}
