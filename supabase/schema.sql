-- NZURI DRIP waitlist database
-- Run this once: Supabase dashboard > SQL Editor > New query > paste > Run.

create extension if not exists citext;

create table if not exists public.waitlist (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null,                 -- case-insensitive, so Ada@x.com = ada@x.com
  whatsapp      text,
  size          text check (size in ('M', 'L', 'Not sure')),
  colour        text check (colour in ('Jet Black', 'Bone')),
  drop_slug     text not null default 'drop-01', -- lets one table serve every future drop
  style         text not null default 'ND-HD-001',
  welcome_sent  boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (email, drop_slug)                      -- one signup per person per drop
);

create index if not exists waitlist_drop_created_idx
  on public.waitlist (drop_slug, created_at);

-- Lock the table. With row level security on and NO policies, the public
-- (anon) key can neither read nor write it. Only the server function, which
-- uses the service_role key, can touch the rows. Nobody can scrape your list.
alter table public.waitlist enable row level security;

-- Handy summary for you in the dashboard. security_invoker makes the view obey
-- the same lock as the table, so the public key still sees nothing.
create or replace view public.waitlist_summary with (security_invoker = true) as
  select drop_slug, colour, size, count(*) as people
  from public.waitlist
  group by drop_slug, colour, size
  order by drop_slug, people desc;
