---
title: "Mer-Nel's online shop and flagship redesign"
template: prd
label: "Initiative PRD"
version: 1.5.0
status: draft
created: "2026-12-19"
updated: "2026-12-19"
sources: [README.md, docs/FINAL_SITE_BRIEF.md, docs/DESIGN_DIRECTION.md, docs/EXPERIENCE_ARCHITECTURE.md, docs/MOTION_IMPLEMENTATION.md, docs/FACT_CHECK_REGISTER.md, docs/REVISION_NOTES.md, src/lib/store.ts]
---
# Mer-Nel's online shop and flagship redesign

## Table of Contents

## Problem and users
<!-- open -->

For G. Studio, the Mer-Nel's owners and the builders and coding agents who slice this work. Builds on the existing concept site and its notes: [README](../../../README.md) and [docs](../../../docs/).

This is a change to an existing product: a working redesign concept (Vite + React + GSAP) whose ordering, cart and dashboard are browser-only demos. A Mer-Nel's manager has seen the concept and said they would call back; no call yet. G. Studio plans to follow up.

**Problem.** Mer-Nel's ordering depends on Facebook conversations. Facebook is good at creating demand; it is not an ordering system. Every routine order needs a person: answer the inquiry, check availability, verify the payment screenshot, coordinate the branch, confirm. When one person is slow, the whole order waits. Root cause: human intervention in every ordinary transaction, not Facebook and not staff effort.

**Signals (user research, unverified):**
- 27 Sep 2026: a Mer-Nel's post on Manila pre-orders says inquiry volume is high and slots are limited.
- 29 Sep 2026: customized birthday cake promotion still asks customers to message for inquiries and pre-orders.
- 2020: a customer review complains of unanswered Facebook inquiries. Historical; not proof of a current problem.
- `mernels.com` exists; not confirmed whether it takes orders.

**Who has it worst.** The staff carry the larger cumulative load (repeated answers, stock checks, branch coordination, payment checks, schedules, complaints, many times a day). The customer feels it first (hunting for the menu and prices, waiting for replies, sending payment proof, following up, not sure the order is confirmed).

**Who it serves.**
- **Customer** (for example Maria, ordering a birthday cake for tomorrow): order a standard cake in 2–3 minutes without messaging.
- **Branch staff:** one order record with dedication, payment and pickup time; no backreading Messenger.
- **Owners and manager:** order, branch and sales visibility; capacity to take more orders.
- **G. Studio:** a flagship business-transformation case study ("From the Red Box to the Home Screen").

**Non-users / boundary.** Facebook stays the marketing and acquisition channel; this replaces message-dependent ordering, not Facebook. Special or custom cakes stay human-assisted.

**Positioning (user's words).** "For three decades, Mer-Nel's has perfected the experience of making cakes. Now, it is time to perfect the experience of buying one."

## OKRs

Confirmed by the user on 19 Dec 2026.

**O1: Win Mer-Nel's.** Judge: the owner or manager.
- KR1.1: The follow-up meeting with the manager happens in the week of 21 Dec 2026 (see OQ-3).
- KR1.2: In that meeting the whole UJ-1 runs live on a phone, start to finish, in test mode, with no crash and no "imagine this part".
- KR1.3: Mer-Nel's agrees to a next step: a paid build, a pilot at one branch, or a written go-ahead.

**O2: Prove ordering without messaging.** Judge: a stopwatch and the dashboard.
- KR2.1: A first-time user orders a standard cake in 3 minutes or less on a mid-range Android phone over 4G.
- KR2.2: The order needs zero chat messages.
- KR2.3: The order shows in the dashboard and the owner's email within 1 minute of payment.

**O3: Flagship quality.** Judge: G. Studio and the numbers.
- KR3.1: The hero's first frame (poster) shows within 2.5 s on a throttled mobile 4G profile; the timelapse plays without stutter.
- KR3.2: Lighthouse mobile performance 85 or higher on the home page.
- KR3.3: A case-study page for G. Studio's portfolio is published after the pitch, with permission or with Mer-Nel's details removed.

## Scope and non-goals
<!-- open -->

**Now (pitch release):**
- E01 catalog from the database: products, variants (size, flavor), prices, real photos, servings.
- E02 order flow: no account, dedication preview, branch, pickup slot with capacity, PayMongo **test mode** checkout (GCash, Maya, card), order ticket with reference and QR claim code.
- Branch inventory, simple form: staff set a daily available count per variant per branch; a paid order reduces it.
- E03 dashboard: staff login, today's orders by status, upcoming pickups, QR claim scan, email per new order.
- E04 hero timelapse and the wow pass on every scene.
- E05 speed, real-phone testing, a demo-to-live switch that stays off.

**Later (after Mer-Nel's agrees):**
- PayMongo live mode and the real business account.
- Custom cake quotation (still human-assisted, but tracked).
- Unified orders from walk-in and Facebook into the same inventory.
- Opt-in celebration reminders; demand forecasting; production planning.
- Real footage in place of the AI hero.

**Non-goals:**
- Replacing Facebook as marketing.
- Delivery and riders; pickup only.
- Customer accounts and loyalty points.
- A POS for walk-in sales.

Candidates from the user's feature list, not yet sorted into now and later:
- Branch-specific inventory; live pickup scheduling; dedication preview; automated payment verification; QR cake claim; production dashboard.
- Custom cake quotation; unified orders across website, walk-in and Facebook; opt-in celebration reminders; demand forecasting.
- Walk-in and Facebook orders must reach the same inventory, or the site can show stock already sold in store.

## Invariants
<!-- open -->

- An order is **confirmed** only when PayMongo says paid, server to server (signed webhook, or a direct lookup if the webhook is late); a redirect or screenshot never confirms.
- Test mode until Mer-Nel's agrees in writing; live keys never in the repo, only in Vercel environment variables.
- Prices, stock and slots come from the database only; the browser never sets a price.
- A paid order never oversells: stock and slot capacity are reserved in one database transaction.
- No customer account required; collect only name, mobile, email (Data Privacy Act, RA 10173); a short privacy notice at checkout.
- A QR claim code is single-use; claiming twice is refused and logged.
- The small AI disclosure line stays until real footage replaces the hero.
- Custom and special cakes stay human-assisted.
- Nothing is presented as Mer-Nel's official site until they approve it.

## Shared nouns and seams
<!-- open -->

**Nouns:**
- **Branch:** a pickup location, with hours.
- **Product:** a cake design (for example the signature chocolate cake).
- **Variant:** a product in one size and flavor, with price and servings.
- **Stock:** available count of a variant at a branch on a date.
- **Pickup slot:** a branch, date and time window with a capacity.
- **Order:** customer contact, branch, slot, items, dedication, status (Pending payment, Confirmed, Preparing, Ready, Claimed, Cancelled).
- **Payment:** the PayMongo checkout session and its result.
- **Claim code:** the single-use QR for an order.
- **Staff user:** a login with a role (staff, owner).

**Seams:**
- Checkout to PayMongo: the server creates a checkout session; PayMongo calls our webhook; the webhook sets the order to Confirmed.
- Order confirmed to email: one email to the owner per confirmed order.
- Order to dashboard: the dashboard reads orders by branch and date.
- Claim: staff scan the QR; the server marks the order Claimed once.

## Journeys
<!-- open -->

Draft from the user's telling; epics are provisional.

- **UJ-1 — Maria orders a standard cake:** opens the site, sees the signature chocolate cake and story with a clear "Order a Cake" (no account needed) → picks a cake with real photos, flavors, sizes, price, servings → types "Happy Birthday, Mama!" and sees an approximate dedication preview, adds candles if offered → picks a branch with stock and a pickup slot (tomorrow, 3:00 PM) → enters contact details and pays (test mode) → gets an order reference, QR claim code, pickup instructions and status → shows the QR at the branch; staff verify, hand over and mark it claimed.
- **UJ-2 — Branch staff run the day:** see today's orders by status (confirmed, preparing, ready, claimed) and upcoming pickups → prepare from one order record → scan the QR at pickup and mark claimed.
- **UJ-3 — Owner or manager gets alerted and oversees:** gets an email per new order → opens the dashboard after login → checks orders, branches and sales.

## Capabilities Matrix
<!-- open -->

| Capability | Customer | Staff | Owner | Epic |
|---|---|---|---|---|
| Browse cakes with real price and photos | yes | | | E01 |
| See stock per branch | yes | edit | edit | E01 |
| Order with dedication preview, no account | yes | | | E02 |
| Pick branch and pickup slot | yes | | set slots | E02 |
| Pay with GCash, Maya or card (test mode) | yes | | | E02 |
| Get order ticket and QR claim code | yes | | | E02 |
| See today's orders and change status | | yes | yes | E03 |
| Scan QR to claim | | yes | yes | E03 |
| Email per new order | | | yes | E03 |
| See sales by branch | | | yes | E03 |
| Watch the opening timelapse and scrollytelling | yes | | | E04 |

## Epic map
<!-- open -->

Provisional, from the read-back; confirmed later.

### E01: Storefront and catalog
Real product, variant, price and branch data from the database in place of hard-coded data.
Saved for this epic:
- Actual photos, flavors, sizes, price, serving capacity, available variants.

### E02: Ordering, pickup and test-mode checkout
Cart, dedication preview, branch and pickup slot, PayMongo checkout in test mode, digital order ticket.
Saved for this epic:
- No account needed to order.
- "Happy Birthday, Mama!" approximate dedication preview; candles if available.
- Order reference, QR claim code, pickup instructions, order status.
- Target: 2–3 minutes for a standard cake.

### E03: Branch operations dashboard
Login, today's orders by status, upcoming pickups, email alert per order, QR claim, production view.
Saved for this epic:
- Example statuses: Confirmed, Preparing, Ready, Claimed.
- Staff never backread Messenger: dedication, payment and pickup time live in one order record.

### E04: Cinematic hero and scrollytelling
The opening timelapse and a "wow" pass across every scene.
Saved for this epic:
- The first, automatic scene is the most impressive: an HD timelapse with long-exposure light trails, cars and people passing.
- "Make everything wow"; whatever will impress the owner.
- Hero timelapse for the pitch: photoreal AI-generated, no money for a videographer yet. Disclosed by one small footer line ("Opening visual: AI-generated concept, to be replaced with original footage.") and one sentence in the pitch. Replace with real footage of the shop once the project is won.

### E05: Performance and launch readiness
Speed, real-device testing, and the switch from demo to live mode.

## Deferred decisions and risks
<!-- open -->

| ID | Decision or question | Owner | Needed by |
|---|---|---|---|
| OQ-1 | **Real operating data:** actual inquiry volume, response times, order handling, inventory system and production capacity | G. Studio with the Mer-Nel's manager | Before a formal business proposal |
| OQ-2 | **Workload figures:** the 100 inquiries/day, 5 min each, 75% automatable (8.3 → 2.1 h/day, 163 h/month) are illustrative, not Mer-Nel's data | G. Studio | Before any claim in the pitch |
| OQ-3 | **Follow-up date with the manager:** resolved, the week of 21 Dec 2026 (exact day to set). The pitch release must be ready before it | G. Studio | Resolved |
| OQ-4 | **Menu, prices and branches for the demo:** use public info, marked as sample data | G. Studio | Before E01 |
| R-1 | **Risk:** the demo is mistaken for Mer-Nel's official shop. Mitigation: "concept" label and test-mode banner at checkout | G. Studio | Before the pitch |
| R-2 | **Risk:** Christmas week is peak season for cake shops; the manager may have little time. Mitigation: a 5-minute phone demo of UJ-1 and a one-page summary to leave behind | G. Studio | Before the pitch |
| R-3 | **Risk:** a week is short for the full pitch scope. Cut order if late: E04 hero and E02 order flow first, then E03 dashboard, then E01 admin editing (sample data is enough for the demo) | G. Studio | Now |
