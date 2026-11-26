# SokoSafi 🥭

**“SokoSafi turns good food at risk of going to waste into affordable meals for the community.”**

A working prototype for the **GDG Pwani Builders Challenge** — Sustainability track.

> This is a **hackathon prototype**. It has not been validated with real Mombasa shops, no real
> businesses are participating, and the impact figures on the dashboard are demo data only — not
> measured real-world outcomes.

---

## 1. The problem

Small shops, bakeries, and food vendors in Mombasa often have good food left near the end of the
day. They risk losing money if it goes unsold, while nearby customers would happily buy it at a
lower price. There's no simple, low-friction way to connect the two.

**Target users:**
- **Shops** — bakeries, grocers, and cooked-food vendors with surplus stock near closing time.
- **Customers** — budget-conscious residents and students in Mombasa looking for a good deal on
  food that's still good to eat.

**Track:** Sustainability

## 2. What SokoSafi does

1. A shop posts a surplus-food offer (item, quantity, original price, sell-by time, pickup area).
2. SokoSafi suggests a **transparent, rule-based discount** — not AI — based on how many hours are
   left before the sell-by time. The shop can see the rule and override the final price.
3. A customer browses offers (filterable by category and pickup area) and reserves one.
4. The shop marks the reservation as **collected** once the customer picks it up.
5. The **impact dashboard** shows items reserved, items rescued (collected), and customer savings.

## 3. Key product decisions & assumptions

These were made so the demo is reliable and honest without over-building:

- **No accounts or login.** The Shop Portal shows *every* offer and reservation in the demo
  marketplace — there's no concept of "my shop" vs. "other shops." This is called out in the UI.
- **Pricing is a simple lookup table**, not machine learning (see [`src/lib/pricing.ts`](src/lib/pricing.ts)):

  | Time left until sell-by | Suggested discount |
  |---|---|
  | More than 24 hours | 10% off |
  | 12–24 hours | 20% off |
  | 6–12 hours | 30% off |
  | 2–6 hours | 40% off |
  | Less than 2 hours | 50% off |

  The shop always sees this rule spelled out and can type in any final price up to the original
  price before publishing.
- **Reservation ≠ payment.** SokoSafi does not process any payment and does not verify food
  safety. This is stated to the customer before they confirm a reservation.
- **"Rescued" only means collected.** A reservation alone does not count as a rescue or contribute
  to savings on the dashboard — only once the shop marks it collected.
- **Data lives in your browser only** (`localStorage`), via a small [zustand](https://github.com/pmndrs/zustand)
  store. It is **not shared across devices, browsers, or with any backend** — refreshing the page
  keeps your data, but opening the app on another device starts from the same seed data.
- **Categories and pickup areas are a fixed short list** (see [`src/types.ts`](src/types.ts)) to
  keep the demo and filters predictable: Bakery, Fruits & Vegetables, Cooked Meals, Dairy & Eggs,
  Snacks, Grains & Cereals, Other; and Nyali, Bamburi, Kizingo, Tudor, Likoni, Mtwapa, Old Town,
  Changamwe.
- **Seed data is fictional**, inspired by Mombasa, and its timestamps are generated relative to
  *now* so the demo never looks stale — including one offer that's already sold out and one that's
  already expired, to show those states on first load.

## 4. Tech stack

- [Vite](https://vite.dev/) + [React 19](https://react.dev/) + TypeScript
- [react-router-dom](https://reactrouter.com/) for client-side routing
- [zustand](https://github.com/pmndrs/zustand) (with its `persist` middleware) for state + `localStorage` persistence
- [Vitest](https://vitest.dev/) for unit tests
- [oxlint](https://oxc.rs/docs/guide/usage/linter) for linting
- Hand-written CSS (no UI framework) for a distinctive, lightweight design

No API keys, paid services, or external accounts are required to run or demo the app.

## 5. Project structure

```
src/
  types.ts            Domain types (Offer, Reservation, categories, areas)
  lib/
    pricing.ts         Rule-based discount engine
    validation.ts       Offer form validation
    impact.ts             Impact dashboard calculations
    store.ts                Zustand store (offers, reservations, actions, persistence)
    format.ts                 KES currency / date / countdown formatting
    useNow.ts                   Hook that re-renders consumers periodically for live countdowns
  data/seed.ts         Fictional seed offers & reservations, generated relative to "now"
  components/         Reusable UI (OfferCard, Badge, ConfirmDialog, ReserveDialog, Layout, ...)
  pages/               LandingPage, CustomerPage, ShopPage, DashboardPage
  __tests__/          Vitest unit tests for pricing, validation, impact, and the store
```

## 6. Running it locally

Requires Node.js 20+ (built and tested with Node 22).

```powershell
npm install
npm run dev       # starts Vite dev server at http://localhost:5173
```

Other scripts:

```powershell
npm run build       # type-checks (tsc -b) and produces a production build in dist/
npm run preview      # serves the production build locally
npm run lint          # runs oxlint
npm run test            # runs the Vitest suite once
npm run test:watch        # runs Vitest in watch mode
```

### Resetting demo data

Click **"Reset demo data"** in the header on any page. It asks for confirmation, then replaces all
offers and reservations with fresh sample data timestamped relative to the current time. You can
also just clear your browser's site data for `localhost`/your deployed domain to start fresh.

## 7. Testing

`npm run test` runs focused unit tests (30 tests across 4 files) covering the logic most likely to
hide bugs:

- **`pricing.test.ts`** — every discount tier, rounding, floor/ceiling behaviour, and that the
  suggestion never exceeds the original price or drops below KES 1.
- **`validation.test.ts`** — every offer-form validation rule (empty fields, non-integer/zero
  quantities, final price above original, expired sell-by time, etc.).
- **`impact.test.ts`** — that only *collected* reservations count toward "rescued" items and
  savings, and that savings sum correctly across multiple reservations.
- **`store.test.ts`** — that reserving decrements `quantityAvailable` immediately, that
  over-quantity/sold-out/expired/invalid reservations are rejected with a friendly error, and that
  marking a reservation collected stamps the correct time and updates its status.

UI flows (filters, the reservation dialog, the shop form, persistence across refresh) were
additionally verified manually end-to-end — see the Definition of Done section below.

## 8. Definition of Done — verified flow

This exact flow was run manually against the dev server before shipping:

1. ✅ Reset demo data from the header.
2. ✅ Added a valid offer ("Whole Wheat Loaf", Bamburi Bake House) and overrode the suggested
   price (Ksh 120 → Ksh 110) before publishing.
3. ✅ Found it in Browse Offers and reserved 3 units.
4. ✅ Stock dropped from 10 → 7 immediately, and remained 7 after a full page refresh.
5. ✅ The Impact dashboard showed it counted in "Items reserved" but **not** in "Items rescued" or
   savings while still just reserved.
6. ✅ Marked it collected from the Shop Portal.
7. ✅ "Items rescued" and "Customer savings" increased correctly, and stayed correct after a full
   page refresh.
8. ✅ Confirmed the "Reserve" button is disabled for the seeded expired offer (Mtwapa Snacks Hub)
   and sold-out offer (Changamwe Grains Co.), and that the shop form rejects empty fields, a final
   price above the original price, and a sell-by time in the past, with friendly inline messages.

## 9. Deployment

The app is a static single-page app (SPA) with no backend, which makes **Firebase Hosting** the
simplest fit (Cloud Run would mean building and running a container just to serve static files —
unnecessary extra cost and complexity for this prototype).

**⚠️ Not yet deployed.** This environment has no Firebase/Google Cloud CLI, credentials, or
project access, so deployment has not been performed. The steps below are ready to run as-is once
you have access.

### Prerequisites

- A Google account and a Firebase project (Hosting is available on the free **Spark** plan — no
  billing account required for this app's expected usage).
- [Node.js](https://nodejs.org/) 20+ and the Firebase CLI: `npm install -g firebase-tools`.

### One-time setup

```powershell
firebase login
firebase use --add        # select or create your Firebase project, give it an alias e.g. "default"
```

This repo already includes a ready-to-use `firebase.json` (serves `dist/`, rewrites all routes to
`index.html` for client-side routing). `firebase use --add` creates a local `.firebaserc` which is
intentionally git-ignored since it's specific to your project.

### Build & deploy

```powershell
npm run build
firebase deploy --only hosting
```

Firebase prints the live Hosting URL (`https://<your-project-id>.web.app`) when the deploy
finishes.

### Costs & limitations of the deployed version

- Firebase Hosting's free tier comfortably covers a hackathon demo (10 GB storage / 360 MB per day
  transfer at time of writing); you are unlikely to incur any cost.
- The deployed app still stores all data in **each visitor's own browser `localStorage`** — it is
  **not a shared backend**. Two judges opening the same URL on different devices will see
  independent copies of the demo data, not a shared marketplace.
- There is no authentication, payment processing, or server-side validation — all validation runs
  client-side, as described above.

## 10. 60-second judge demo script

1. **Land on the home page.** *"SokoSafi helps small Mombasa food shops sell good surplus food
   before it expires, instead of throwing it away."* Point out the 5-step flow.
2. **Shop Portal → Post a surplus offer.** Fill in a quick offer (e.g. "Chapati, pack of 4, Ksh
   100, sell by in 90 minutes"). *"Watch the price suggestion — it's a simple, transparent rule
   based on time left, not AI, and I can still override it."* Publish it.
3. **Browse Offers.** Filter by category or area, find the new offer, and reserve 2 units.
   *"Stock drops immediately, and this is clearly not a payment — just a pickup reservation."*
4. **Impact dashboard.** *"Items reserved just went up, but items *rescued* didn't — because
   nothing's been collected yet."*
5. **Back to Shop Portal → Reservations.** Mark the reservation collected. *"Now it counts."*
6. **Impact dashboard again.** Show the rescued count and KES savings update live. *"These are
   demo numbers for this browser only — but this is the full loop we'd build on for a real
   pilot."*

## 11. Honest future improvements

These are **not** implemented today — listed separately so it's clear what exists vs. what's next:

1. **Real accounts and a shared backend** (e.g. Firestore) so shops have their own private
   inventories, reservations sync across devices, and the marketplace is genuinely shared between
   customers and shops rather than living in one browser's `localStorage`.
2. **Notifications** (SMS/WhatsApp, popular in Kenya) to alert nearby customers when a new surplus
   offer goes live near them, and to remind customers and shops close to the sell-by/pickup time.
3. **Lightweight shop verification and ratings** so customers can trust that a listed shop is real
   and that food quality/safety expectations are consistently met — paired with real validation
   from actual Mombasa vendors, which this prototype has intentionally not claimed to have done.
