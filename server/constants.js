// Allowed values and the facts the email shows for each choice.
// Keep the names in sync with src/config.js and supabase/schema.sql.

export const SIZES = ["M", "L", "Not sure"];
export const COLOURS = ["Jet Black", "Bone"];

// File names of the product pictures in public/email/
//   hoodie-<colour>-<size>.png   e.g. hoodie-jet-m.png, hoodie-bone-any.png
export const COLOUR_SLUG = { "Jet Black": "jet", Bone: "bone" };
export const SIZE_SLUG = { M: "m", L: "l", "Not sure": "any" };

// Swatch colour shown next to the colour name
export const COLOUR_HEX = { "Jet Black": "#151515", Bone: "#e9e2d3" };

// Flat garment measurements in cm, from the tech pack (page 3)
export const SIZE_SPECS = {
  M: { chest: 63, length: 70, sleeve: 62 },
  L: { chest: 67, length: 72, sleeve: 63.5 }
};
