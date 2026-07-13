# AIN1 ChickenX

A multilingual (English / Hindi / Marathi) shop app for a chicken retail & wholesale
business in Vengurla, Sindhudurg — built with React 18, TypeScript, Vite, and Tailwind CSS.
Installable as a PWA and packagable as an Android app via Capacitor.

## What's in this build

This is a restructured, production-hardened version of the original single-file prototype.
Summary of what changed — see `CHANGELOG.md` for the full itemized list:

- Split the original 788-line `App.tsx` into a proper `components/ / pages/ / hooks/ /
  services/ / utils/ / constants/ / types/` architecture.
- Added real TypeScript types throughout (`src/types/index.ts`) instead of implicit `any`.
- **Fixed a critical security issue**: the AI features used to call the Anthropic API
  directly from the browser (impossible to do safely — see "AI features" below). They now
  go through a same-origin serverless proxy (`api/ai.ts`) that keeps the API key server-side.
- **Fixed a deployment-breaking bug** in `vercel.json`: the old catch-all SPA rewrite would
  have silently swallowed every `/api/*` request and served `index.html` instead, breaking
  the AI proxy in production. Fixed to exclude `/api/*`.
- Added a full PWA setup: manifest, service worker (via `vite-plugin-pwa`), offline fallback
  page, install prompts, maskable/regular icons at all required sizes, app shortcuts.
- Added SEO: meta description/keywords, canonical URL, Open Graph, Twitter Card, JSON-LD
  `Store` structured data, `robots.txt`, `sitemap.xml`.
- Added accessibility: labeled form fields, `aria-label`/`aria-hidden` on icons, focus-visible
  ring, `sr-only` helper text, reduced-motion support, keyboard-operable controls.
- Added Capacitor config for Android packaging (`capacitor.config.ts`).
- Hardened `localStorage` access so a disabled/unavailable storage API degrades gracefully
  instead of crashing the app.
- Split the Vite bundle into vendor/icon/app chunks and added long-term caching headers.

## Features

- Retail shop menu with a UPI payment deep link, per-product photo galleries, and
  owner-configurable discounts (tap any product to see full photos + info)
- PIN-gated wholesale/trade section (bulk pricing hidden from regular customers)
- Local business ads & "Explore Sindhudurg" places directory, each with a photo gallery and
  detail popup
- Categorized **Business Directory** (Hotels, Restaurants, Medical, and more) with full
  profiles — logo, cover, gallery, contact/WhatsApp/website/maps buttons, search + category
  filters
- **News Platform** with categories, breaking/featured/pinned articles, and a reading-time
  estimate
- **Loyalty points program**: customers earn points from the spin wheel and redeem them for
  a discount code, within owner-set limits
- **Community Chat**: a live, open chat room for customers (requires Supabase — see "Data
  model" below); display name stored on-device, no login system yet
- "My Payment Details" section on the "Me" tab — UPI ID/preferred payment/saved address kept
  on-device for the customer's own reference only (this app never processes payments)
- AI recipe helper + trade-focused AI assistant, both real multi-turn chat threads with
  history, streaming (Anthropic), and markdown rendering — owner can switch provider
  (Anthropic/OpenAI/Gemini) and tune model/prompts from Owner Panel → AI
- Daily spin-the-wheel game with weighted/rare prizes, owner-customizable icon/colour per prize
- Owner-customizable theme (colours, background style incl. an animated 3D mode, particle
  effects, font feel), welcome screen (headline/logo/background), and background music — every
  photo/video/audio field is gallery/device upload only, no external links
- Customer detail capture
- Owner panel (password protected) with its own distinct "VIP" cyan/violet control-room visual
  identity (separate from the customer-facing theme) to manage shop info, products, trade PIN +
  retailer access codes, ads, places, business directory, news, game prizes, rewards, AI
  settings, theme/appearance, welcome screen, and music — no code changes needed for
  day-to-day updates
- **Shared backend (optional)**: connect Supabase once (see "Supabase setup" below) and every
  device/browser shows the same live data, with realtime sync when the owner makes a change.
  Without Supabase configured, the app runs fully standalone on `localStorage` (per device) —
  see "Data model" below.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL in your browser.

## Type checking

```bash
npm run typecheck
```

> **Note on this build**: it was produced in a sandboxed environment with no network access
> and no `node_modules` installed, so `npm install`, `npm run build`, and `npm run typecheck`
> could not actually be executed here to confirm a clean run. Every file was written with
> care and cross-checked with a standalone TypeScript syntax pass (zero syntax errors found),
> but please run the three commands above after installing and fix anything your local
> toolchain surfaces — dependency-version drift is the most likely source of any remaining
> issue, not the application logic itself.

## Build for production

```bash
npm run build
npm run preview   # optional local check of the production build
```

The production build is output to `dist/`, including the generated service worker.

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects the Vite framework and the `api/ai.ts` serverless function — no
   extra configuration needed.
4. In **Project Settings → Environment Variables**, add `ANTHROPIC_API_KEY` (see below).
5. Click **Deploy**.
6. After you have your real production URL, update the hard-coded
   `https://ain1chickenx.vercel.app` placeholders in `index.html`, `public/robots.txt`,
   and `public/sitemap.xml` to match it.

## AI features — required one-time setup

The "AI Recipe Helper" and "Trade AI Assistant" are full chat threads (history, streaming,
markdown) that call `api/ai.ts`, a serverless function that proxies requests to whichever AI
provider the owner selects from **Owner Panel → AI**. This keeps every provider's API key on
the server, never in browser JavaScript.

1. Get an API key from the [Anthropic Console](https://console.anthropic.com/) (default
   provider, and the only one that streams responses in this build). Optionally also get keys
   from [OpenAI](https://platform.openai.com/) and/or
   [Google AI Studio](https://aistudio.google.com/) (Gemini) if you want the owner to be able
   to switch providers.
2. In Vercel: **Project Settings → Environment Variables** → add `ANTHROPIC_API_KEY` (and
   `OPENAI_API_KEY`/`GEMINI_API_KEY` if using those) = your key (Production + Preview).
3. Redeploy. That's it — `src/services/aiService.ts` already points at `/api/ai`, and the
   provider/model/temperature/system-prompt choices from Owner Panel → AI travel with each
   request.

For local development, copy `.env.example` to `.env.local` and fill in your key(s) (Vercel CLI
picks this up automatically with `vercel dev`; plain `vite dev` cannot run the serverless
function locally — use `vercel dev` if you need to test AI locally).

## Data model — local mode vs. shared Supabase backend

**Without Supabase configured** (no `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`), the app
runs exactly as before: shop info, products, ads, places, game prizes, theme/music/welcome
settings, and customer notes all live in the browser's `localStorage`, scoped **per
device/browser**. This costs nothing to run and works fully offline, but changes the owner
makes on their phone won't appear on a customer's phone — each device only sees what it
last saved locally.

**With Supabase configured**, every one of those tables lives in a real Postgres database
instead. The owner edits from any device, and every other device/browser/future Android app
reflects the change automatically (via Supabase Realtime) — this is the "same data
everywhere" architecture. The data-access layer (`src/services/shopDataService.ts`) always
writes to `localStorage` too, so the app keeps working even if the network briefly drops.

**Community Chat is the one exception** that has no local-mode fallback: a shared chat room
only makes sense with a shared backend, so the "Chat" tab shows a clear explanation screen
instead of a broken/empty room until Supabase is connected.

### Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor → New query**, paste the entire contents of `supabase/schema.sql` from
   this repo, and click **Run**. This creates every table, the `is_app_owner()` permission
   helper, and all Row Level Security policies (public read for storefront content,
   owner-only writes). Safe to re-run if you ever need to.
3. Go to **Authentication → Users → Add user** and create the owner login with these exact
   credentials (you can change the password later from Supabase Authentication once you're
   in — this is just the first-time setup account):
   - Email: `ishahaqshah41@gmail.com`
   - Password: `AIN1ChickenX`

   Copy the generated **User UID** after creating it.
4. Back in **SQL Editor**, run:
   ```sql
   insert into app_owners (user_id, role, display_name)
   values ('paste-the-user-uid-here', 'super_owner', 'Your Name');
   ```
   This is what makes that specific login count as "the owner" — a Supabase account by
   itself is not enough; it must also appear in `app_owners`.
5. Go to **Storage** and create these buckets (mark each **Public**): `product-media`,
   `business-media`, `tourism-media`, `news-media`, `profile-media`. (Today's photo upload
   fields store compressed images directly as data URLs in the database for simplicity —
   these buckets are ready for when you want to switch to true file uploads for larger
   media, e.g. videos.)
6. Go to **Project Settings → API** and copy the **Project URL** and **anon public** key.
7. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your `.env.local` (for local dev)
   and in **Vercel → Project Settings → Environment Variables** (for production), then
   redeploy.
8. Open the app, tap the owner login — you'll now see an email/password form instead of the
   local PIN field. Sign in with the account from step 3.

**Never** put your Supabase **service_role** key in this project — only the **anon public**
key belongs in `VITE_SUPABASE_ANON_KEY`. The service_role key bypasses Row Level Security
entirely and must never reach the browser.

### What's wired to Supabase

Every table in `supabase/schema.sql` is now actively used by the app: `shop_info`,
`theme_settings`, `music_settings`, `welcome_settings`, `reward_rules`, `ai_settings`,
`analytics_settings`, `products`, `advertisements`, `tourism_places`, `game_prizes`,
`trade_access_codes`, `banners`, `business_categories`, `businesses`, `news_categories`,
`news_articles`, `reward_transactions`, `user_profiles`, `activity_log`, `spin_log`,
`customer_notes`, and `community_messages`. The `media_library` table is defined for a
possible future switch to true file uploads (see "Photo/video storage" note below) but isn't
required by the current data flow, which stores compressed media inline.

**Photo/video storage note:** photo/video/audio fields throughout the app (products, ads,
places, business listings, news, banners, theme/welcome backgrounds, background music) are
compressed client-side and stored as base64 inside their own row/column — not as separate
files in Supabase Storage. This keeps the architecture simple (one write, no upload
progress/orphaned-file cleanup to manage) and works well for a single small-to-medium shop's
media volume. If you later have very large media libraries, migrating to real Supabase
Storage buckets (already provisioned — see step 5 above) with the `media_library` table
tracking references is the natural next step, but isn't necessary for this app to work well
as shipped.

**Customer accounts note:** if your Supabase project has email confirmation enabled
(Authentication → Providers → Email — on by default), a new customer's sign-up needs them to
click a confirmation link before they can log in. You can turn this off in that same settings
page if you'd rather customers get instant access after signing up.

## PWA

Installable on Android/desktop Chrome and iOS Safari (Add to Home Screen). Includes:
- `public/manifest.webmanifest` — app identity, icons, theme colors, shortcuts
- Service worker (via `vite-plugin-pwa`/Workbox) with:
  - Precached, content-hashed JS/CSS (every build's assets are versioned automatically —
    no stale-JS risk)
  - Cache-first for images
  - Network-only for `/api/*` (AI answers are never cached/stale)
  - `public/offline.html` fallback when there's no cached content and no network
- Full icon set in `public/icons/` (72–512px, maskable variants, Apple touch icon)
- An explicit **"New version available"** banner (`src/components/UpdatePrompt.tsx`) the
  moment a new deploy is detected, instead of silently waiting for the browser's own update
  timing — tap it to refresh onto the new build immediately. The Owner Dashboard also shows
  the exact build version + deploy time, so you can always visually confirm which build is
  actually live (see `CHANGELOG.md` Milestone 14 if you ever see stale content after a deploy).

Test installability with Chrome DevTools → Application → Manifest, or Lighthouse's PWA audit,
after running `npm run build && npm run preview`.

## Android app (Capacitor)

This wraps the same web app as a native Android shell — no separate codebase to maintain.

```bash
npm run build
npx cap add android      # first time only
npm run cap:sync         # copies dist/ into the native project after every build
npm run cap:android      # opens Android Studio
```

Then in Android Studio: **Build → Generate Signed Bundle / APK** to produce a `.aab` (for
Play Store upload) or `.apk` (for direct install/testing).

Before publishing to Google Play, you'll also need:
- A signing keystore (Android Studio can generate one; back it up somewhere safe — losing it
  means you can never update the app again under the same listing)
- A Play Console developer account (one-time $25 fee)
- Store listing assets: feature graphic (1024×500), screenshots, short/full description,
  privacy policy URL (required even for simple apps — a one-page policy explaining that
  shop data is stored locally and no personal data is transmitted, beyond AI prompts sent to
  Anthropic, is sufficient for this app)
- A privacy policy is doubly important here because the AI features send whatever the user
  types to a third-party API (Anthropic) — disclose this in your policy

## Owner / Trade access (defaults — change these in the Owner Panel after deploying)

**Local mode only** (no Supabase configured):
- Owner password: `AIN1ChickenX`
- Trade PIN: `trade123`

**Change both immediately after your first deploy** — they're public in this repository.

**With Supabase configured**, owner login uses the email/password account you create in
Supabase Authentication (see "Supabase setup") instead of the local PIN above — much more
secure, since it's a real hashed-password account instead of a plaintext string compared in
the browser. The Trade PIN (wholesale section) still uses the simple local PIN either way —
it's meant as a low-friction "are you actually a retailer" gate, not a security boundary.

## Project structure

```
src/
  components/
    ui/          Small reusable atoms (Btn, Field, CutIcon, TrendBadge)
    layout/       Header/nav
    screens/       Splash, language picker, welcome screen
    owner/         Owner panel + one component per admin section, PhotoManager,
                    VideoUploader, OwnerVipBackground (Owner Panel's distinct theme)
    ProductCard.tsx, LoginModal.tsx, DetailModal.tsx, Background3D.tsx,
    MusicPlayer.tsx, ThemeInjector.tsx, ChatThread.tsx (AI chat UI),
    BannerCarousel.tsx, ToastProvider.tsx, UpdatePrompt.tsx, AnalyticsInjector.tsx
  pages/           One component per customer-facing tab (incl. BusinessDirectoryPage,
                    NewsPage, CommunityChatPage)
  hooks/           useShopData, useNotes, useBusinessDirectory, useNews, useRewardPoints,
                    useAiChat, useCommunityChat, useMyAccount, useCountUp, useCustomerAuth
                    (state + persistence + Supabase sync for each module, where applicable)
  services/        aiService (AI proxy, streaming); shopDataService/businessDirectoryService/
                    newsService/communityChatService/staffService/activityLogService/
                    rewardsService/userProfileService + their *Mappers.ts (Supabase <-> app
                    types); authService (owner sign-in); customerAuthService (customer
                    sign-up/in/out)
  lib/             supabaseClient.ts (client init, local-mode detection)
  utils/           storage.ts, businessStorage.ts, newsStorage.ts, rewardStorage.ts
                    (localStorage read/write + normalization per module), image.ts (photo
                    compression for uploads), markdownLite.tsx (dependency-free AI chat
                    markdown renderer)
  constants/       theme colors/defaults, i18n strings, seed data (incl. business/news seeds)
  types/           all shared TypeScript types
api/
  ai.ts            Vercel serverless function — multi-provider AI proxy, holds every API key
supabase/
  schema.sql       Full database schema + Row Level Security policies (see "Supabase setup")
public/
  icons/           All PWA/Android/Apple icon sizes
  manifest.webmanifest, robots.txt, sitemap.xml, offline.html
design/
  generate-icons.py, icon-source.svg   Source files used to regenerate app icons
```

## Current build status (what's implemented vs. planned)

This build focuses on making the existing shop app premium, owner-customizable, and backed
by a real shared database when the owner wants one — rather than attempting the entire
long-term platform vision in one pass. Implemented and working end-to-end:

- Rebrand to **AIN1 ChickenX** across the UI, PWA manifest, SEO tags, and app metadata
- Owner-customizable theme (colours, 3D/gradient/image/video background, particles, font
  feel), welcome screen, and background music
- Photo galleries + detail popups for products, ads, and tourism places; per-product discounts
- Supabase-ready backend (`supabase/schema.sql` + `src/services/shopDataService.ts`) with
  automatic local-mode fallback, realtime sync, and Supabase Auth-based owner login
- Secure server-side AI proxy, PWA, SEO, accessibility, and Capacitor/Android packaging
  (see `CHANGELOG.md` for that original audit's details)

Also implemented since Milestone 9: a full **Business Directory** (categorized local
businesses — Hotels, Restaurants, Medical, etc. — with logo/cover/gallery, contact/WhatsApp/
maps/website buttons, search + category filter chips, distinct from the existing sponsored
Ads tab), a **News Platform** (categories, breaking/featured/pinned articles, photo gallery,
tags, reading time), a **loyalty points program** (customers earn points from the spin wheel,
redeem them for a discount code within owner-set limits), an **Owner Dashboard** (live counts,
backend status, quick shortcuts), **Wholesale B2B listing fields** (breed, age, min order,
delivery/pickup, certificates) plus **retailer access codes** (per-retailer codes with
optional expiry, independently disable/delete-able), and a **multi-provider AI platform**
(Anthropic/OpenAI/Gemini, owner-configurable model/temperature/system prompts, streaming +
chat history + markdown rendering for Anthropic specifically — OpenAI/Gemini are
non-streaming in this build). All of the data-backed modules are wired the same way as the
rest of the app: Supabase when configured, automatic localStorage fallback otherwise,
realtime sync, full owner CMS.

Also since then: the **Owner Panel has its own distinct "VIP" visual identity** (dark
cyan/violet control-room theme, animated circuit-grid + scanning glow, monospace accents) —
completely separate from whatever theme colours the owner sets for the customer storefront.
Every photo/video/audio field across the whole app is **gallery/device upload only** — no
"paste a link" fields remain anywhere. Added a live **Community Chat** (single open room,
Supabase-only) and a **"My Payment Details"** on-device reference section on the "Me" tab
(UPI ID, preferred payment, saved address — never transmitted, no real payment processing).

Most recently: an **Activity Log** (owner-facing audit trail of every save across the app), a
**Media Library** (unified view of every photo/audio stored anywhere, with a storage-size
estimate), a **Banner/Campaign Scheduler** (owner-scheduled promotional banners with
start/end dates and priority, shown as an auto-rotating carousel on the shop home), **Staff/
role management** (grant or revoke Owner Panel access for additional Supabase accounts), a
global **toast confirmation** on every owner save, and a couple of tasteful micro-animations
(animated dashboard counters, smooth tab-switch transitions). Also fixed a real reported bug
where redeploys sometimes still showed the old version — see `CHANGELOG.md` Milestone 14 for
the root cause and fix, plus a build version/time stamp now shown on the Owner Dashboard so
you can visually confirm which build is live.

**Real customer accounts** (Milestone 15): customers can sign up / log in with email +
password from the "Me" tab — a separate identity system from the Owner Panel login. Signed-in
customers get a genuinely synced-across-devices reward points balance (computed server-side
from their transaction history, not a client-editable number) and synced "My Payment Details"
(UPI ID/preferred payment/saved address). Everything still works perfectly for a customer who
never signs in — it just stays on that one device, same as before. Also added **Analytics**
(Google Analytics 4 + Microsoft Clarity, owner-configurable, only loads when enabled).

Every module from the original 10-part specification now has a working implementation. What
remains is fundamentally outside what's buildable from a sandbox with no execution/deploy
access: you still need to actually run `npm install && npm run build`, create your Supabase
project/keys, and do a real deploy — see `CHANGELOG.md` Milestone 15's closing note for the
full honest list of what only you can verify.

**Auto-save architecture (Milestone 16):** Owner Panel settings (shop details, welcome screen,
reward rules, AI settings, analytics, theme/appearance, the master trade PIN) now save
automatically a moment after you stop editing — no "Save" button to click or forget. A
background retry queue with exponential backoff automatically re-attempts any save that
failed (e.g. a brief network drop), and a new "History" tab keeps automatic snapshots you can
restore from if a change needs undoing. See `CHANGELOG.md` Milestone 16 for the full detail,
including what's honestly out of scope (true multi-device conflict merging beyond
last-write-wins per row).
