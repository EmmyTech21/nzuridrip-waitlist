// Announce the drop to everyone on the list.
//
//   npm run launch:dry    shows who would get it, sends nothing
//   npm run launch:send   actually sends
//
// Reads the same variables as the site (.env.local). Run it on your own computer.

import { createClient } from "@supabase/supabase-js";
import { launchEmail } from "../server/email.js";
import { sendBatch } from "../server/resend.js";

const send = process.argv.includes("--send");
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const need = ["SUPABASE_URL", "RESEND_API_KEY", "EMAIL_FROM", "SITE_URL", "LAUNCH_URL"];
const missing = need.filter((k) => !process.env[k]);
if (!supabaseKey) missing.push("SUPABASE_SECRET_KEY");
if (missing.length) {
  console.error("Missing in .env.local:", missing.join(", "));
  process.exit(1);
}

const siteUrl = process.env.SITE_URL.replace(/\/$/, "");
const dropSlug = process.env.DROP_SLUG || "drop-01";
const supabase = createClient(process.env.SUPABASE_URL, supabaseKey, {
  auth: { persistSession: false }
});

// Page through the list, 1000 rows at a time.
const emails = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await supabase
    .from("waitlist")
    .select("email")
    .eq("drop_slug", dropSlug)
    .order("created_at", { ascending: true })
    .range(from, from + 999);
  if (error) throw error;
  emails.push(...data.map((r) => r.email));
  if (data.length < 1000) break;
}

console.log(`${emails.length} people on ${dropSlug}.`);
if (!send) {
  console.log("Dry run: nothing sent. First 5:", emails.slice(0, 5).join(", "));
  console.log("Run `npm run launch:send` to send for real.");
  process.exit(0);
}

const mail = launchEmail({
  siteUrl,
  launchUrl: process.env.LAUNCH_URL,
  subject: process.env.LAUNCH_SUBJECT
});

// Resend accepts 100 emails per batch call and about 2 calls per second.
for (let i = 0; i < emails.length; i += 100) {
  const chunk = emails.slice(i, i + 100);
  await sendBatch(chunk.map((to) => ({ to, ...mail })));
  console.log(`Sent ${Math.min(i + 100, emails.length)} / ${emails.length}`);
  await new Promise((r) => setTimeout(r, 700));
}
console.log("Done.");
