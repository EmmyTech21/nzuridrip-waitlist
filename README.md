# NZURI DRIP waitlist

A React site with a 3D hoodie, an email signup, a Postgres database for the list, and a designed confirmation email.

```
Visitor's phone ──► React page (Vercel)
                        │  POST /api/join
                        ▼
              api/join.js (Vercel function)
                 │               │
                 ▼               ▼
        Supabase database     Resend (sends the welcome email)
```

Why it is built this way: the secret keys live only in the server function, never in the browser. The database is locked so nobody can read your list except you.

## What is where

```
api/join.js            server function: validate, save, send welcome email
server/email.js        email design (welcome + launch)  <- edit wording here
server/resend.js       tiny Resend client
server/constants.js    allowed sizes and colours
supabase/schema.sql    the database table
scripts/send-launch.mjs  announce the drop to the whole list
src/config.js          headline, copy, specs, colours  <- edit the page text here
src/components/        Header, HoodieStage, StageControls, Signup, Details
src/three/             hoodie.js (the model) and stage.js (scene, lights, drag)
src/lib/api.js         the one place the browser calls your server
src/styles.css         all styling, colours at the top
public/email/           logo and the 6 colour/size pictures used in emails
```

## Before you start

You need a computer (Windows, Mac or Linux) with **Node 20.6 or newer** (https://nodejs.org) and **Git**. No computer? Open the project on GitHub in Safari and use **GitHub Codespaces**, which gives you a coding environment in the browser.

Create free accounts at: **GitHub**, **Vercel**, **Supabase**, **Resend**.

---

## Step 1. Run it on your computer

```bash
cd nzuridrip-waitlist
npm install
cp .env.example .env.local     # on Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:5173. `VITE_API_MOCK=1` in `.env.local` pretends the signup worked, so you can work on the look without any backend.

The 3D hoodie is built from simple shapes, so expect to tune it. Lighting is in `src/three/stage.js`, shape points are in `src/three/hoodie.js`.

## Step 2. Create the database (Supabase)

1. supabase.com > **New project**. Pick a region close to your visitors (Europe or South Africa if offered) and save the database password somewhere safe.
2. Open **SQL Editor > New query**, paste all of `supabase/schema.sql`, press **Run**.
3. Copy two things:
   - **Project URL** (click **Connect** at the top of the dashboard) -> `SUPABASE_URL`
   - **Secret key** (Settings > API Keys, starts with `sb_secret_`) -> `SUPABASE_SECRET_KEY`

The secret key can read everything and skips the table lock. (The older `service_role` key also works, but Supabase is retiring it.) It goes only into Vercel's environment variables and your own `.env.local`. Never put it in the `src` folder or post it anywhere.

You can see signups any time in **Table Editor > waitlist**, and export them with the **Export to CSV** button.

## Step 3. Set up the email (Resend)

1. resend.com > **API Keys** > **Create API Key** (permission: Sending access). Copy it now, it is shown once -> `RESEND_API_KEY`.
2. Resend > **Domains > Add Domain**. Enter a subdomain: `updates.nzuridrip.com` (keeps your main domain's email reputation separate). Region: pick the closest one.
3. Resend shows DNS records (SPF and DKIM, usually 1 MX + TXT records). In Vercel go to **Domains > nzuridrip.com > DNS Records** and add each one exactly as shown (Name, Type, Value). Copy the value with the copy button.
4. Back in Resend press **Verify DNS Records**. It can take 15 minutes up to a few hours. Wait for **Verified**.
5. Add a DMARC record in Vercel DNS: Type `TXT`, Name `_dmarc`, Value `v=DMARC1; p=none;`.
6. Set these in Vercel (**Settings > Environment Variables**) and in `.env.local`:
   - `EMAIL_FROM` = `NZURI DRIP <hello@updates.nzuridrip.com>`
   - `EMAIL_REPLY_TO` = an inbox you actually read (replies from customers land here)
   - `SITE_URL` = `https://nzuridrip.com`
7. **Redeploy** (Deployments > the latest one > Redeploy). Then sign up with a different email than your Resend one to test.

Until the domain is verified, Resend only lets you send test emails to your own address. Signups still save; the welcome email just will not reach other people yet.

### The welcome email

When someone joins, `api/join.js` saves them, then sends the welcome email with a picture of the colour and size they chose. The pictures are in `public/email/`:

```
hoodie-jet-m.png    hoodie-jet-l.png    hoodie-jet-any.png
hoodie-bone-m.png   hoodie-bone-l.png   hoodie-bone-any.png
```

`any` is used when the person picks "Not sure". They are illustrations built from the tech pack. When you have real sample photos, export them at 1120 x 620 px with the **same file names** and redeploy; the email picks them up with no code change.

Images are loaded from `SITE_URL`, so they only appear once the site is live at that address (not on localhost). Some mail apps hide images until the reader taps "Show images"; the text and measurements still read fine without them.

## Step 4. Fill in `.env.local`

Open `.env.local` and set the values. For a real test, change `VITE_API_MOCK=1` to `VITE_API_MOCK=0`.

## Step 5. Test the whole thing locally

The `/api` function does not run under plain `npm run dev`. Use Vercel's local server instead:

```bash
npx vercel dev
```

It asks you to log in and link a project; accept the defaults. Open the address it prints, sign up with your own email, then check:

- a new row appears in Supabase **Table Editor > waitlist**
- the welcome email arrives (check spam the first time)

## Step 6. Put it on GitHub

```bash
git init
git add .
git commit -m "NZURI DRIP waitlist"
```

Create an empty repository on github.com, then run the two commands GitHub shows you (`git remote add origin ...` and `git push -u origin main`). `.env.local` is ignored by git, so your keys stay private.

## Step 7. Deploy on Vercel

1. vercel.com > **Add New > Project** > import your GitHub repository.
2. Framework is detected as **Vite**. Leave the defaults.
3. Open **Environment Variables** and add every server variable from `.env.example`: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `SITE_URL`, `DROP_SLUG`. Do **not** add `VITE_API_MOCK`.
4. **Deploy.** Every later `git push` redeploys automatically.

## Step 8. Connect your domain

Vercel > your project > **Settings > Domains** > add your domain and follow the DNS instructions. Then set `SITE_URL` to `https://yourdomain.com` and redeploy, so the logo and button in the email point to the live site.

Send yourself one more signup from the live site to confirm.

---

## Day to day

**Change the wording on the page:** `src/config.js`.
**Change the email wording:** the text inside `welcomeEmail()` in `server/email.js`. The look is in `shell()`.
**Preview the emails without sending:** `npm run email:preview`, then open `preview-welcome-jet-m.html`, `preview-welcome-bone-l.html` and the others in your browser.
**Download the list:** Supabase > Table Editor > waitlist > Export to CSV.

## Launch day

1. Put the shop link in `LAUNCH_URL` in `.env.local`.
2. `npm run launch:dry` shows how many people would get the email and sends nothing.
3. `npm run launch:send` sends it to everyone on the list, in batches.

## Scaling up, in the order I would do it

1. **Stop bots properly.** Add Cloudflare Turnstile or hCaptcha to the form and verify the token in `api/join.js`. The hidden honeypot field only stops basic bots.
2. **Rate limit** `/api/join` (Vercel Firewall rules, or Upstash Ratelimit) so one person cannot flood it.
3. **Add Drop 02.** The table already has a `drop_slug` column. Change `DROP_SLUG` to `drop-02` and the new list starts clean, in the same table.
4. **Take pre-orders.** Add Paystack or Flutterwave Checkout so people can pay a deposit. Create an `orders` table next to `waitlist` and handle the payment webhook in a new function under `api/`.
5. **More products.** Move the content in `src/config.js` into a `products` table, and show the 3D model per product (`buildHoodie()` is the only hoodie-specific file).
6. **Know what works.** Add privacy-friendly analytics (Plausible or Vercel Analytics) and track how many visitors join.
7. **Replace the logo images** in `src/assets` with a clean vector export so the 3D logo and the embroidery stay sharp.

## Data and privacy

You are collecting emails and phone numbers, so keep a short privacy note on the site saying what you store and why, and honour STOP requests (delete the row in Supabase). Nigeria's data protection law (NDPA) applies.

## Costs

Everything above has a free tier that is enough to launch. Free tiers have limits (emails per day and month on Resend, and Supabase free projects can pause when unused), so check their current pricing pages before launch day.
