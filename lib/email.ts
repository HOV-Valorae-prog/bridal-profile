import "server-only";
// Email via Resend's HTTP API (https://resend.com). Optional: if
// RESEND_API_KEY is not set, emails are skipped and the site still works.

async function send(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) console.error("email failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("email error", e);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function emailReportReady(to: string, name: string, link: string) {
  return send(
    to,
    "Your Bridal Style Report is ready 💍",
    `<div style="font-family:Georgia,serif;color:#4a3b3b;max-width:520px">
      <h2 style="font-weight:normal">Hi ${esc(name)},</h2>
      <p>Your payment is confirmed and your personal Bridal Style Report is ready.</p>
      <p><a href="${esc(link)}" style="display:inline-block;background:#a1474d;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none">Open my report</a></p>
      <p style="font-size:13px;color:#6b5d5a">Keep this email — the link is your private access to the report. You can download it as a PDF from the report page.</p>
    </div>`,
  );
}

export function emailAdminNewPayment(orderId: string, amount: number, txn: string, method: string, adminLink: string) {
  const to = process.env.ADMIN_EMAIL ?? "";
  return send(
    to,
    `New payment to verify: ${orderId} (Rs. ${amount})`,
    `<p>Order <b>${esc(orderId)}</b> says they paid <b>Rs. ${amount}</b> via ${esc(method)}.</p>
     <p>Transaction ID: <b>${esc(txn)}</b></p>
     <p>Check your ABL statement, then approve it: <a href="${esc(adminLink)}">${esc(adminLink)}</a></p>`,
  );
}
