// Writes preview HTML files so you can open the emails in a browser without
// sending anything:   npm run email:preview
//
// Look at preview-welcome-jet-m.html, preview-welcome-bone-l.html, etc.
// The pictures load from public/email/, so the previews use a local file path.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { welcomeEmail, launchEmail } from "../server/email.js";

const siteUrl = process.env.SITE_URL || pathToFileURL(resolve("public")).href;

const combos = [
  ["Jet Black", "M"],
  ["Jet Black", "L"],
  ["Jet Black", "Not sure"],
  ["Bone", "M"],
  ["Bone", "L"],
  ["Bone", "Not sure"]
];

for (const [colour, size] of combos) {
  const name = `preview-welcome-${colour === "Bone" ? "bone" : "jet"}-${size === "Not sure" ? "any" : size.toLowerCase()}.html`;
  writeFileSync(name, welcomeEmail({ colour, size, siteUrl }).html);
  console.log("wrote", name);
}
writeFileSync("preview-launch.html", launchEmail({ siteUrl, launchUrl: siteUrl }).html);
console.log("wrote preview-launch.html");
