# Your Bridal Profile

A South Asian bridal styling calculator: body type + skin undertone → a paid,
personalised style report with a look for every wedding event. Prices in PKR.

## How it works

1. **Free:** height + measurements (+ optional weight) → silhouette; wrist photo/live scan (required) → skin tone & undertone, with 3 optional refining questions; pick events.
2. **Free reveal:** “Graceful Silhouette, Golden Glow” + an Instagram Story share card.
3. **Paywall (Generate my Style):** name, email, WhatsApp, optional follower code (Rs. 2,500 → Rs. 1,500).
4. **Payment:** buyer pays your ABL account by RAAST / JazzCash / Easypaisa / bank app, then enters the Transaction ID.
5. **You approve** at `/admin` after checking your ABL statement → the report is generated on the server, emailed, and unlocked (with PDF download).

The recommendation engine (`lib/engine.ts`) runs only on the server; the paid
text is never sent to the browser until the order is approved. Camera/photo
analysis runs only in the buyer's browser — images are never uploaded.

## Pages

| Path | What |
|---|---|
| `/` | The calculator |
| `/pay/[id]?k=…` | Payment instructions + status (private link) |
| `/r/[id]?k=…` | The paid report (private link) |
| `/admin` | Approve / reject payments, see revenue |

## Deploy (Vercel)

1. Import this GitHub repo in Vercel.
2. Storage → add **Neon Postgres** (sets `DATABASE_URL`). The table is created automatically.
3. Settings → Environment Variables: copy everything from `.env.example` and fill it in.
4. Deploy. Put the URL in your Instagram bio.

Selling reports is commercial use, which needs a Vercel **Pro** plan.

## Other hosts (Railway, Netlify, any Node server)

The app is a standard Next.js server: build with `npm run build`, start with
`npm start` (it reads `PORT`). Set the same environment variables as above,
with `DATABASE_URL` from neon.tech (or any Postgres). Vercel Analytics only
loads on Vercel.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in ADMIN_PASSWORD; add ALLOW_FILE_STORE=1 to test without a database
npm run dev
```

Without `DATABASE_URL`, orders are saved to `.data/orders.json` (local only).

## Switching to an automatic gateway later

Set `PAYMENT_MODE=gateway` once ABL provides merchant API docs and keys, and
implement the gateway checkout + callback in `lib/payments.ts` (a callback
route should verify the bank's signature and then run the same logic as the
admin “approve” action).
