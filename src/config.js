// Everything you will want to change without touching components lives here.

export const BRAND = {
  name: "NZURI DRIP",
  style: "ND-HD-001",
  drop: "Drop 01",
  headline: "The Signature Hoodie",
  lede:
    "Heavyweight French terry, cut oversized and boxy with a dropped shoulder. The first run is small. Join the waitlist and you hear about it before everyone else."
};

// hex numbers are used by the 3D model, ink is the logo colour on that body colour
export const COLORWAYS = {
  jet: { label: "Jet Black", body: 0x1b1b1a, rib: 0x222221, lining: 0x060606, cord: 0xf1f1f1, ink: "#ffffff" },
  bone: { label: "Bone", body: 0xe9e2d3, rib: 0xe2dac8, lining: 0xcfc6b2, cord: 0x151515, ink: "#141414" }
};

// Keep in sync with server/constants.js and supabase/schema.sql
export const SIZES = ["M", "L", "Not sure"];

export const SPECS = [
  { term: "Fabric", value: "300–320 GSM", note: "French terry, cotton-rich, pre-shrunk" },
  { term: "Fit", value: "Oversized", note: "Boxy body, dropped shoulder, rib cuffs and hem" },
  { term: "Sizes", value: "M · L", note: "Launch sizes for the first run" },
  { term: "Colours", value: "Jet Black · Bone", note: "ND chest monogram, NZURI DRIP on the back" }
];

export const PERKS = [
  { title: "First access", text: "The waitlist hears about Drop 01 before it opens to the public." },
  { title: "Your size and colour", text: "Tell us what you want now so we can plan the run around you." },
  { title: "Price and date", text: "We send both to the list first, by email or WhatsApp." }
];
