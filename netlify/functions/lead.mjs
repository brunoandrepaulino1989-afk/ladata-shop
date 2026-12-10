// POST /api/lead  ->  price request or technical sheet download for saunas and ice tubs.
// Emails the lead to sales@ladata.shop (plus ORDER_NOTIFY_TO), and returns the sheet link for downloads.
import { sendEmail, esc, json, SITE } from "../lib/shop.mjs";

const PRODUCTS = {
  "komorebi-sauna": "Komorebi Sauna",
  "argent-sauna": "Argent Sauna",
  "aegis-sauna": "Aegis Sauna",
  "diamanto-sauna": "Diamanto Sauna",
  "loylyttaa-sauna": "Löylyttää Sauna",
  "eco-sauna-vidro": "Eco-Sauna Vidro",
  "eco-sauna-mini-vidro": "Eco-Sauna Mini Vidro",
  "ladata-pro-icetub": "Ladata Pro-Icetub",
};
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
  return json({ ok: true, sheet: type === "sheet" ? sheet : null });
};

export const config = { path: "/api/lead" };
