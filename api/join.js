// Vercel serverless function: POST /api/join
// Validates the signup, saves it in Supabase, then sends the welcome email.
// The secret keys live only here (server side). The browser never sees them.

import { createClient } from "@supabase/supabase-js";
import { welcomeEmail } from "../server/email.js";
import { sendEmail } from "../server/resend.js";
import { SIZES, COLOURS } from "../server/constants.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function reply(res, status, body) {
  return res.status(status).json(body);
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return reply(res, 405, { error: "method_not_allowed" });
  }

  // The new "secret key" (sb_secret_...). The older service_role key still works too.
  const { SUPABASE_URL, SITE_URL } = process.env;
  const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("join: missing SUPABASE_URL or SUPABASE_SECRET_KEY");
    return reply(res, 500, { error: "server_not_configured" });
  }

  const body = readBody(req);

  // Honeypot: real people never fill the hidden "company" field, bots do.
  // Pretend it worked so the bot moves on.
  if (body.company) return reply(res, 200, { ok: true });

  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return reply(res, 400, { error: "invalid_email" });
  }

  const size = SIZES.includes(body.size) ? body.size : "Not sure";
  const colour = COLOURS.includes(body.colour) ? body.colour : null;
  const whatsapp = String(body.whatsapp || "").replace(/[^\d+ ]/g, "").trim().slice(0, 20) || null;
  const dropSlug = process.env.DROP_SLUG || "drop-01";

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false }
  });

  const { data, error } = await supabase
    .from("waitlist")
    .insert({ email, whatsapp, size, colour, drop_slug: dropSlug })
    .select("id")
    .single();

  if (error) {
    // 23505 = unique violation: this email is already on the list for this drop.
    if (error.code === "23505") return reply(res, 200, { ok: true, already: true });
    console.error("join: insert failed", error);
    return reply(res, 500, { error: "save_failed" });
  }

  // Saving the signup is what matters. If the email fails, the person is
  // still on the list and we log it so you can resend later.
  try {
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      const mail = welcomeEmail({ colour, size, siteUrl: (SITE_URL || "").replace(/\/$/, "") });
      await sendEmail({ to: email, ...mail });
      await supabase.from("waitlist").update({ welcome_sent: true }).eq("id", data.id);
    }
  } catch (err) {
    console.error("join: welcome email failed", err);
  }

  return reply(res, 200, { ok: true, already: false });
}
