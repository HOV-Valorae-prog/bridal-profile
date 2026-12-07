import Legal from "@/components/Legal";
import FeedbackBox from "@/components/FeedbackBox";
import { BUSINESS_NAME, CONTACT_EMAIL, CONTACT_WHATSAPP, HANDLE, waLink } from "@/lib/business";

export const metadata = { title: `Contact us — ${BUSINESS_NAME}` };

export default function Contact() {
  return (
    <>
      <Legal title="Contact us">
        <p>We&apos;re happy to help with questions about your report, an order, a payment or a refund. We usually reply within 24 hours.</p>
        <ul>
          {HANDLE && <li>Instagram: <a href={`https://instagram.com/${HANDLE}`} target="_blank" rel="noreferrer">@{HANDLE}</a> (send us a DM)</li>}
          {CONTACT_EMAIL && <li>Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>}
          {CONTACT_WHATSAPP && <li>WhatsApp: <a href={waLink(CONTACT_WHATSAPP)} target="_blank" rel="noreferrer">{CONTACT_WHATSAPP}</a></li>}
          <li>Or use the form below — it comes straight to our team.</li>
        </ul>
        <p>If your message is about an order, please include your order reference (it starts with <b>BP-</b> and is shown on your payment page and report).</p>
      </Legal>
      <div className="wrap" style={{ paddingTop: 0 }}><FeedbackBox kind="contact" /></div>
    </>
  );
}
