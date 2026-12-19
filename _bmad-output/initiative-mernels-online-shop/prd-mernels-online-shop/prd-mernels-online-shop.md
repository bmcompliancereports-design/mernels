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
<!-- open -->

## Scope and non-goals
<!-- open -->

Candidates from the user's feature list, not yet sorted into now and later:
- Branch-specific inventory; live pickup scheduling; dedication preview; automated payment verification; QR cake claim; production dashboard.
- Custom cake quotation; unified orders across website, walk-in and Facebook; opt-in celebration reminders; demand forecasting.
- Walk-in and Facebook orders must reach the same inventory, or the site can show stock already sold in store.

## Invariants
<!-- open -->

## Shared nouns and seams
<!-- open -->

## Journeys
<!-- open -->

Draft from the user's telling; epics are provisional.

- **UJ-1 — Maria orders a standard cake:** opens the site, sees the signature chocolate cake and story with a clear "Order a Cake" (no account needed) → picks a cake with real photos, flavors, sizes, price, servings → types "Happy Birthday, Mama!" and sees an approximate dedication preview, adds candles if offered → picks a branch with stock and a pickup slot (tomorrow, 3:00 PM) → enters contact details and pays (test mode) → gets an order reference, QR claim code, pickup instructions and status → shows the QR at the branch; staff verify, hand over and mark it claimed.
- **UJ-2 — Branch staff run the day:** see today's orders by status (confirmed, preparing, ready, claimed) and upcoming pickups → prepare from one order record → scan the QR at pickup and mark claimed.
- **UJ-3 — Owner or manager gets alerted and oversees:** gets an email per new order → opens the dashboard after login → checks orders, branches and sales.

## Capabilities Matrix
<!-- open -->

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

