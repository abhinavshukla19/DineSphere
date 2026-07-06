# Frontend Design Prompt: Rebuild the UI/UX From Zero

## Directive

Ignore and discard any existing UI for this project. Do **not** reference, reuse, or iterate on the current design — start from a blank canvas. I'm not happy with what exists, so treat this as a ground-up visual and interaction redesign. Your job is to invent a fresh, distinctive design language for the whole product, not to reskin what's there.

Before writing any screens, propose the **design system** (direction, tokens, type, components). Show me that first, get a thumbs-up, then build the screens.

## What the product is

A single web platform that unifies three experiences: **food delivery**, **table reservations**, and **event discovery**. It serves three distinct users, each with their own surface:

- **Consumer app** — discover nearby venues, order delivery, book tables, find events, track live orders on a map, write reviews for loyalty points.
- **Restaurant partner dashboard** — manage delivery orders + physical tables in one view, accept/reject incoming orders in real time, toggle menu availability, see review sentiment and daily revenue.
- **Courier app** — receive dispatch alerts, navigate, track earnings.

These three surfaces should feel like one family but read as clearly different modes — the consumer side is warm and inviting; the merchant and courier sides are dense, fast, utilitarian.

## Design direction I want

Aim for a **premium, modern, editorial** feel — think a high-end food/hospitality brand, not a generic delivery clone. Avoid the tired "orange gradient + rounded card grid" look that every delivery app defaults to. I want:

- A confident, intentional aesthetic with a clear point of view — a real palette, real type pairing, generous whitespace, and a distinct personality.
- Food and venue imagery treated as the hero (S3-hosted photos) — layouts that make photography shine.
- A cohesive design-token system: color scales, spacing scale, radii, elevation/shadow, typography scale — all as reusable variables.
- Smooth, purposeful micro-interactions (state transitions, order-status animations, cart changes) — motion that communicates, never decorative noise.
- Full responsive behavior, mobile-first but excellent on desktop.
- Accessibility: sufficient contrast, focus states, keyboard nav, sensible touch targets.

Pick and commit to a specific aesthetic direction (propose 1–2 options with a named vibe, e.g. "warm editorial", "clean Scandinavian", "dark premium"). Don't hedge with a bland middle-ground.

## Screens to design (consumer, in priority order)

1. **Home / Discovery** — geospatial search hero. Filters for cuisine, rating, and distance (km). Restaurant/event cards sorted by distance + rating. A location context (map or "near me").
2. **Restaurant detail** — hero imagery, menu (schemas vary widely per restaurant, so the menu component must be flexible), table-reservation entry point, reviews.
3. **Unified cart & checkout** — one cart that holds a delivery order AND a table reservation together. Must visually handle the rule that delivery items can only come from a single restaurant. Mock payment step.
4. **Live order tracking** — real-time state machine `Accepted → Preparing → Courier Assigned → In Transit → Delivered`, with a live map and a clear status timeline. This is a signature screen — make it feel alive.
5. **Gamified review flow** — the differentiator. Post-order, prompt the user to write a detailed review. The UI should actively encourage long, high-quality text: show a live reward/points meter that grows with word count, keyword use, and photo uploads; surface AI-suggested keywords (based on order history) as tappable chips; celebrate submission with earned loyalty points. Make writing a good review feel rewarding, not like a chore.
6. **Events discovery** — browse/ticket live events, cross-sold alongside dining.
7. **Profile / loyalty** — points balance, order history, saved places.

## Screens to design (merchant dashboard)

Unified command view: incoming delivery queue (accept/reject in real time), physical table availability/management, menu availability toggles, daily revenue aggregates, and review sentiment. Dense, glanceable, built for speed during a busy service.

## Screens to design (courier)

Dispatch alert, active-delivery navigation view, earnings tracker. Minimal, large tap targets, usable one-handed on the move.

## Technical constraints for the build

- **React.js** components.
- Deliver a documented **design-token layer** (CSS variables or a theme object) as the single source of truth for color, type, spacing, radius, shadow.
- Build a small **component library** first (buttons, inputs, cards, chips, badges, status pills, modals, toasts) then compose screens from it — consistency over one-off styling.
- Real-time surfaces (order tracking, merchant queue) update via WebSockets, so design explicit states for: connecting, live, reconnecting, and stale/dropped.
- Design all component states: default, hover, active, focus, disabled, loading (skeletons), empty, and error.

## Deliverables

1. A design-direction proposal (named aesthetic, palette, type pairing, sample token values) — **show this first and wait for approval**.
2. The reusable component library.
3. The screens above, composed from that library, fully responsive, with realistic seed content (real-feeling restaurant names, food imagery placeholders, coordinates) so it demos well.

Start with the design system proposal only. Do not build screens until I approve the direction.