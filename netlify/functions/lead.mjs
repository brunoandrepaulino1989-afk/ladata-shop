// POST /api/lead  ->  price request or technical sheet download for saunas and ice tubs.
// Emails the lead to sales@ladata.shop (plus ORDER_NOTIFY_TO), and returns the sheet link for downloads.
// For a price request, the person also gets an automatic email with the retail price.
import { sendEmail, esc, json, SITE } from "../lib/shop.mjs";

const PRODUCTS = {
  "komorebi-sauna": "Komorebi Sauna",
  "argent-sauna": "Argent Sauna",
  "aegis-sauna": "Aegis Sauna",
  "diamanto-sauna": "Diamanto Sauna",
  "tampere-sauna": "Tampere Sauna",
  "bourgogne-sauna": "Bourgogne Sauna",
  "eco-sauna-vidro": "Eco-Sauna Vidro",
  "eco-sauna-mini-vidro": "Eco-Sauna Mini Vidro",
  "ladata-pro-icetub": "Ladata Pro-Icetub",
};
// Retail prices, VAT included (same as the retail price list). Change them here and in the price list generator.
const PRICES = {
  "komorebi-sauna": 22750,
  "argent-sauna": 21400,
  "aegis-sauna": 34800,
  "diamanto-sauna": 47600,
  "tampere-sauna": 39400,
  "bourgogne-sauna": 16800,
  "eco-sauna-vidro": 12300,
  "eco-sauna-mini-vidro": 8600,
  "ladata-pro-icetub": 19800,
};
const IMAGES = {
  "komorebi-sauna": "komorebi-sauna-w.jpg",
  "argent-sauna": "argent-sauna-w.jpg",
  "aegis-sauna": "aegis-sauna-w.jpg",
  "diamanto-sauna": "diamanto-sauna-w.jpg",
  "tampere-sauna": "tampere-sauna-w2.jpg",
  "bourgogne-sauna": "bourgogne-sauna-w.jpg",
  "eco-sauna-vidro": "eco-sauna-vidro.jpg",
  "eco-sauna-mini-vidro": "eco-sauna-mini-vidro.jpg",
  "ladata-pro-icetub": "ladata-pro-icetub-w2.jpg",
};
const SALES = "sales@ladata.shop";
const euro = (v) => "€" + v.toLocaleString("en-GB");

function priceEmail({ first, slug, product }) {
  const INK = "#111111", MUTED = "#6b6b6b", LINE = "#e6e3dc", CREAM = "#f6f1e7", BG = "#f4f2ee", RED = "#b0141f";
  const F = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif";
  const a = (href, t) => `<a href="${href}" style="color:${INK};text-decoration:underline">${t}</a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(product)} · price</title></head>
<body style="margin:0;padding:0;background:${BG};${F};color:${INK}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">The price of the ${esc(product)} is ${euro(PRICES[slug])}, VAT included.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td align="center" style="padding:6px 0 22px"><a href="${SITE}"><img src="${SITE}/img/ladata-logo.png" alt="Ladata · House of Human Optimisation" height="34" style="display:block;height:34px;width:auto;border:0"></a></td></tr>
<tr><td style="background:#ffffff;border-radius:18px;overflow:hidden">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="background:${INK};padding:36px 36px 32px;color:#ffffff">
<div style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#cfcac0">Your price request</div>
<div style="font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-.02em;margin-top:12px">Thank you${first ? `, ${esc(first)}` : ""}.</div>
<div style="font-size:15px;line-height:1.6;color:#e7e3db;margin-top:12px">Here is the price of the ${esc(product)} you asked about.</div>
</td></tr>
<tr><td align="center" style="padding:28px 36px 0"><a href="${SITE}/product#${slug}"><img src="${SITE}/img/${IMAGES[slug]}" alt="${esc(product)}" width="320" style="display:block;width:320px;max-width:100%;height:auto;border:0"></a></td></tr>
<tr><td style="padding:18px 36px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}"><tr>
<td style="padding:18px 0;font-size:18px;font-weight:700">${esc(product)}<br><span style="font-size:13px;font-weight:400;color:${MUTED}">Retail price · 23% VAT included</span></td>
<td align="right" style="padding:18px 0;font-size:26px;font-weight:700;white-space:nowrap">${euro(PRICES[slug])}</td></tr></table></td></tr>
<tr><td style="padding:16px 36px 0;font-size:14px;line-height:1.6;color:#333">Installation and shipping are not included in the price. Both are quoted on request for each project: reply to this email with the address and we will send you a quote.</td></tr>
<tr><td style="padding:22px 36px 0"><div style="background:${CREAM};border-radius:12px;padding:20px 20px;font-size:14px;line-height:1.6">
<div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${RED};font-weight:700;margin-bottom:6px">Trade prices are available</div>
Interior designers, architects, spas, hotels and clubs can buy at trade prices. To receive our trade pricing, write to ${a("mailto:" + SALES + "?subject=" + encodeURIComponent("Trade pricing · " + product), SALES)}.</div></td></tr>
<tr><td align="center" style="padding:28px 36px 8px">
<a href="${SITE}/fichas/ficha-tecnica-${slug}.pdf" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;border-radius:999px;padding:14px 26px;font-weight:700;font-size:14px">Download the technical sheet</a>
<div style="margin-top:12px">${a(SITE + "/product#" + slug, "See the " + esc(product))}</div></td></tr>
<tr><td style="padding:24px 36px 32px"><div style="border-top:1px solid ${LINE};padding-top:20px;font-size:14px;line-height:1.7;color:#333">Questions? Just reply to this email, or write to ${a("mailto:" + SALES, SALES)}.<br><span style="color:${MUTED}">The Ladata team</span></div></td></tr>
</table></td></tr>
<tr><td align="center" style="padding:18px 12px 0;font-size:12px;line-height:1.6;color:${MUTED}">Prices in euros. Prices may change without notice; the price on your order confirmation applies.<br>Ladata Portugal, Lda · House of Human Optimisation<br>Rua Tomaz Ribeiro 550, Matosinhos, Portugal</td></tr>
</table></td></tr></table></body></html>`;
}

const clean = (v, n) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const type = b.type === "sheet" ? "sheet" : "price";
  const slug = clean(b.slug, 60);
  const product = PRODUCTS[slug];
  if (!product) return json({ error: "Unknown product." }, 400);
  const sheet = `/fichas/ficha-tecnica-${slug}.pdf`;
  // Honeypot: bots fill the hidden field. Answer as if it worked, send nothing.
  if (clean(b.website, 200)) return json({ ok: true, sheet: type === "sheet" ? sheet : null });

  const name = clean(b.name, 120), phone = clean(b.phone, 40), email = clean(b.email, 160), industry = clean(b.industry, 80);
  if (!name) return json({ error: "Please write your name." }, 400);
  if (!/^[+()\d\s.-]{6,}$/.test(phone)) return json({ error: "Please write a valid phone number." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please write a valid email." }, 400);
  if (!industry) return json({ error: "Please choose your industry." }, 400);

  const what = type === "sheet" ? "Technical sheet download" : "Price request";
  const row = (k, v) => `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;white-space:nowrap">${k}</td><td style="padding:6px 0">${v}</td></tr>`;
  const html = `<div style="font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#111;font-size:14px;line-height:1.5">
<h2 style="margin:0 0 4px">${what}: ${esc(product)}</h2>
<p style="margin:0 0 16px;color:#6b6b6b">${type === "price" ? "This person is waiting for a price. Reply to this email to answer them." : "This person downloaded the technical sheet. Reply to this email to follow up."}</p>
<table style="border-collapse:collapse">${row("Name", esc(name))}${row("Phone", `<a href="tel:${esc(phone.replace(/[^\d+]/g, ""))}">${esc(phone)}</a>`)}${row("Email", `<a href="mailto:${esc(email)}">${esc(email)}</a>`)}${row("Industry", esc(industry))}${row("Product", `<a href="${SITE}/product#${slug}">${esc(product)}</a>`)}${row("Request", what)}</table></div>`;

  const to = [...new Set(["sales@ladata.shop", ...String(process.env.ORDER_NOTIFY_TO || "").split(",")].map((a) => a.trim().toLowerCase()).filter(Boolean))];
  try {
    await sendEmail({ to, subject: `${what} · ${product} · ${name}`, html, replyTo: email });
  } catch (e) {
    console.error("lead email failed", e.message);
    // The sheet is not secret: still let the person download it, the request is in the function log.
    if (type === "sheet") return json({ ok: true, sheet });
    return json({ error: "We could not send your request right now." }, 502);
  }
  let priceSent = false;
  if (type === "price" && PRICES[slug]) {
    try {
      await sendEmail({ to: email, from: `Ladata <${SALES}>`, replyTo: SALES, subject: `${product} · your price`, html: priceEmail({ first: name.split(/\s+/)[0], slug, product }) });
      priceSent = true;
    } catch (e) {
      // The team already has the request and will answer by hand.
      console.error("price email failed", e.message);
    }
  }
  return json({ ok: true, sheet: type === "sheet" ? sheet : null, priceSent });
};

export const config = { path: "/api/lead" };
