// Email design.
//
// Emails are built from tables and inline styles because mail apps (Gmail,
// Outlook, Apple Mail) ignore most modern CSS. Keep it that way.
//
// The welcome email shows a picture of the exact colour and size the person
// picked. The pictures live in public/email/ and are linked by absolute URL
// (SITE_URL + /email/...), so SITE_URL must be your real, public site address.
//
// Edit the wording in welcomeEmail() and launchEmail(). The look is in shell().

import { COLOUR_HEX, COLOUR_SLUG, SIZE_SLUG, SIZE_SPECS } from "./constants.js";

const INK = "#0d0d0c";
const PANEL = "#151513";
const RAISED = "#1b1a17";
const LINE = "#2c2b27";
const BONE = "#efeae0";
const MUTED = "#a39e91";
const GOLD = "#c9a24c";
const GOLD_INK = "#171204";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
const DISPLAY = "Arial Narrow, Arial, Helvetica, sans-serif";
const MONO = "Menlo, Consolas, Courier New, monospace";

/* ------------------------------ building blocks ------------------------------ */

function shell({ preheader, siteUrl, hero, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>NZURI DRIP</title>
<style>
  @media (max-width:620px){
    .px{padding-left:22px !important;padding-right:22px !important}
    .h1{font-size:38px !important;line-height:38px !important}
    .stack{display:block !important;width:100% !important}
    .gap{padding-top:14px !important}
  }
</style>
</head>
<body style="margin:0;padding:0;background:${INK};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${INK};font-size:1px;line-height:1px;">${preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${INK}" style="background:${INK};">
<tr><td align="center" style="padding:28px 12px 36px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
    <tr><td align="center" style="padding-bottom:22px;">
      <img src="${siteUrl}/email/badge.png" width="64" height="64" alt="NZURI DRIP" style="display:block;border:0;border-radius:32px;">
    </td></tr>
    <tr><td bgcolor="${PANEL}" style="background:${PANEL};border:1px solid ${LINE};border-radius:20px;overflow:hidden;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${hero ? `<tr><td style="font-size:0;line-height:0;">${hero}</td></tr>` : ""}
        <tr><td class="px" style="padding:34px 36px 38px;font-family:${FONT};color:${BONE};">
          ${body}
        </td></tr>
      </table>
    </td></tr>
    <tr><td align="center" class="px" style="padding:26px 20px 0;font-family:${FONT};font-size:12px;line-height:19px;color:${MUTED};">
      You are getting this because you joined the NZURI DRIP waitlist.<br>
      Reply with the word STOP and we will remove you from the list.<br>
      <span style="font-family:${MONO};letter-spacing:1.5px;">NZURI DRIP &middot; MADE IN NIGERIA</span>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const eyebrow = (t) =>
  `<div style="font-family:${MONO};font-size:12px;letter-spacing:2.2px;text-transform:uppercase;color:${GOLD};padding-bottom:14px;">${t}</div>`;

const heading = (t) =>
  `<div class="h1" style="font-family:${DISPLAY};font-size:46px;line-height:44px;font-weight:bold;text-transform:uppercase;color:${BONE};padding-bottom:18px;">${t}</div>`;

const paragraph = (t, bottom = 24) =>
  `<p style="margin:0 0 ${bottom}px;font-family:${FONT};font-size:16px;line-height:25px;color:${MUTED};">${t}</p>`;

const label = (t) =>
  `<div style="font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">${t}</div>`;

function button(href, text) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td bgcolor="${GOLD}" style="background:${GOLD};border-radius:10px;">
      <a href="${href}" style="display:inline-block;padding:15px 30px;font-family:${DISPLAY};font-size:20px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${GOLD_INK};text-decoration:none;">${text}</a>
    </td></tr></table>`;
}

function divider() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:6px 0 28px;"><div style="height:1px;line-height:1px;font-size:1px;background:${LINE};">&nbsp;</div></td></tr></table>`;
}

// The picture of the hoodie in the person's colour and size.
function heroImage({ colour, size, siteUrl }) {
  const c = COLOUR_SLUG[colour] || "jet";
  const s = SIZE_SLUG[size] || "any";
  const nice = [COLOUR_SLUG[colour] ? colour : "Jet Black", size && size !== "Not sure" ? `size ${size}` : "sizes M and L"].join(", ");
  return `<img src="${siteUrl}/email/hoodie-${c}-${s}.png" width="600" alt="NZURI DRIP Signature Hoodie, ${nice}, front and back" style="display:block;width:100%;max-width:600px;height:auto;border:0;">`;
}

// "Your pick" card: colour swatch + name, and the measurements for the size.
function pickCard({ colour, size }) {
  const hasColour = Boolean(COLOUR_HEX[colour]);
  const swatch = hasColour
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
         <td width="16" height="16" bgcolor="${COLOUR_HEX[colour]}" style="width:16px;height:16px;background:${COLOUR_HEX[colour]};border:1px solid #5a564c;border-radius:8px;font-size:0;line-height:0;">&nbsp;</td>
         <td style="padding-left:10px;font-family:${FONT};font-size:18px;font-weight:bold;color:${BONE};">${colour}</td>
       </tr></table>`
    : `<span style="font-family:${FONT};font-size:18px;font-weight:bold;color:${BONE};">Jet Black</span>`;

  const sizeText = size && size !== "Not sure" ? size : "M or L";

  const cell = (name, value) =>
    `<td align="center" style="padding:12px 6px;font-family:${FONT};">
       <div style="font-size:18px;font-weight:bold;color:${BONE};">${value}<span style="font-size:12px;font-weight:normal;color:${MUTED};"> cm</span></div>
       <div style="font-family:${MONO};font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:${MUTED};padding-top:3px;">${name}</div>
     </td>`;

  const specRow = (sz) => {
    const s = SIZE_SPECS[sz];
    const head = size === "Not sure" || !size
      ? `<td style="padding:12px 0 12px 14px;font-family:${MONO};font-size:12px;letter-spacing:1.6px;color:${GOLD};width:44px;">${sz}</td>`
      : "";
    return `<tr>${head}${cell("Chest", s.chest)}${cell("Length", s.length)}${cell("Sleeve", s.sleeve)}</tr>`;
  };
  const sizes = size === "Not sure" || !SIZE_SPECS[size] ? ["M", "L"] : [size];

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${RAISED}" style="background:${RAISED};border:1px solid ${LINE};border-radius:14px;margin:0 0 26px;">
    <tr>
      <td width="50%" style="padding:18px 20px 6px;" valign="top">${label("Your colour")}<div style="padding-top:8px;">${swatch}</div></td>
      <td width="50%" style="padding:18px 20px 6px;text-align:right;" valign="top" align="right">${label("Your size")}<div style="padding-top:8px;font-family:${FONT};font-size:18px;font-weight:bold;color:${BONE};">${sizeText}</div></td>
    </tr>
    <tr><td colspan="2" style="padding:4px 12px 14px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${LINE};">
        ${sizes.map(specRow).join("")}
      </table>
      <div style="padding:0 8px;font-family:${FONT};font-size:12px;line-height:18px;color:${MUTED};">Flat garment measurements, oversized fit.${size === "Not sure" ? " Not sure? Lay your favourite hoodie flat, measure it, and reply with the chest width. We will tell you which size fits best." : ""}</div>
    </td></tr>
  </table>`;
}

function steps(items) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items
    .map(
      ([title, text], i) => `<tr>
        <td width="34" valign="top" style="padding:0 0 18px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" width="26" height="26" style="width:26px;height:26px;border:1px solid ${GOLD};border-radius:13px;font-family:${MONO};font-size:12px;color:${GOLD};">${i + 1}</td></tr></table>
        </td>
        <td valign="top" style="padding:2px 0 18px;font-family:${FONT};">
          <div style="font-size:16px;font-weight:bold;color:${BONE};">${title}</div>
          <div style="font-size:14px;line-height:21px;color:${MUTED};padding-top:2px;">${text}</div>
        </td>
      </tr>`
    )
    .join("")}</table>`;
}

/* --------------------------------- the emails --------------------------------- */

// colour and size are checked against fixed lists before they get here, so they
// are safe to put in the HTML. Never pass free text from a visitor.
export function welcomeEmail({ colour, size, siteUrl }) {
  const hero = heroImage({ colour, size, siteUrl });
  const pick = [COLOUR_HEX[colour] ? colour : null, size && size !== "Not sure" ? `size ${size}` : null].filter(Boolean);

  const body = [
    eyebrow("Style ND-HD-001 &middot; Drop 01"),
    heading("You're on the list"),
    paragraph(
      "Thanks for joining the NZURI DRIP waitlist. The Signature Hoodie is being made in a small first run, and you will hear about it before it opens to everyone."
    ),
    pickCard({ colour, size }),
    label("What happens next"),
    `<div style="height:14px;line-height:14px;font-size:1px;">&nbsp;</div>`,
    steps([
      ["You are on the list", "Nothing more to do. We have saved your colour and size."],
      ["You hear first", "We email you the price and the drop date before the public sees them."],
      ["Drop day", "The waitlist gets access first, while the first run lasts."]
    ]),
    divider(),
    paragraph("Want a different colour or size? Just reply to this email and we will update your spot.", 24),
    button(siteUrl, "See the hoodie")
  ].join("");

  const text = [
    "You're on the NZURI DRIP list.",
    "",
    "Thanks for joining the waitlist. The Signature Hoodie (style ND-HD-001) is being made in a small first run, and you will hear about it before it opens to everyone.",
    pick.length ? `Your pick: ${pick.join(", ")}.` : "",
    size === "Not sure"
      ? `Sizes (flat, cm): M chest ${SIZE_SPECS.M.chest}, length ${SIZE_SPECS.M.length}. L chest ${SIZE_SPECS.L.chest}, length ${SIZE_SPECS.L.length}.`
      : SIZE_SPECS[size]
        ? `Size ${size} (flat, cm): chest ${SIZE_SPECS[size].chest}, length ${SIZE_SPECS[size].length}, sleeve ${SIZE_SPECS[size].sleeve}.`
        : "",
    "",
    "What happens next:",
    "1. You are on the list. We have saved your colour and size.",
    "2. You hear first. We email the price and the drop date before the public.",
    "3. Drop day. The waitlist gets access first, while the first run lasts.",
    "",
    "Want a different colour or size? Reply to this email.",
    siteUrl,
    "",
    "Reply STOP and we will remove you from the list.",
    "NZURI DRIP - Made in Nigeria"
  ]
    .filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i > 0))
    .join("\n");

  return {
    subject: "You're on the NZURI DRIP list",
    html: shell({
      preheader: pick.length
        ? `Saved: ${pick.join(", ")}. You will hear about Drop 01 before everyone else.`
        : "You're on the list for Drop 01. Here is what happens next.",
      siteUrl,
      hero,
      body
    }),
    text
  };
}

// Sent to the whole list when the drop opens. See scripts/send-launch.mjs.
export function launchEmail({ siteUrl, launchUrl, subject }) {
  const body = [
    eyebrow("Drop 01 &middot; Waitlist first"),
    heading("It's open"),
    paragraph("The Signature Hoodie is live, and you are getting it before the public. The first run is small, so do not wait."),
    button(launchUrl, "Get yours")
  ].join("");

  const text = `Drop 01 is open.\n\nThe Signature Hoodie is live, and you are getting it before the public. The first run is small, so do not wait.\n\nGet yours: ${launchUrl}\n\nReply STOP and we will remove you from the list.\nNZURI DRIP - Made in Nigeria`;

  return {
    subject: subject || "Drop 01 is open",
    html: shell({
      preheader: "Waitlist first. The Signature Hoodie is live.",
      siteUrl,
      hero: heroImage({ colour: "Jet Black", size: "Not sure", siteUrl }),
      body
    }),
    text
  };
}
