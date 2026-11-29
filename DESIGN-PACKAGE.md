# Ridgeline Heating, Cooling & Plumbing - Design Package

## 1. Brand Premise
**Brand:** Ridgeline Heating, Cooling & Plumbing (fictional portfolio demo brand, disclosed in footer)
**Market:** Denver Metro, Colorado (Denver, Aurora, Lakewood, Littleton, Arvada, Englewood)
**Phone:** (303) 555-0194
**Licenses:** CO Master Plumber #MP-0024189 | CO Mechanical Contractor #MC-0041822 | NATE Certified | EPA Section 608 | BBB A+
**Core Premise:** Written prices before any wrench turns, answered 24/7 by real Denver technicians with zero sales quotas.
Derived from homeowner complaints in HVAC and plumbing forums: people hate private-equity chains that send commission salespeople, refuse written quotes, and push full replacements during a no-heat emergency. Every page proves speed, transparency, and honest repair-first craft.

## 2. Palette Tokens (Trade Blue + Urgent Heating Red, Harmonized with Winter-to-Warm Photography)
```css
:root {
  --canvas: #F4F6FA;
  --surface: #FFFFFF;
  --surface-tint: #E9EFF7;
  --navy-deep: #0B1526;
  --navy-mid: #12233E;
  --blue-trust: #16478E;
  --blue-hover: #0F356E;
  --red-urgent: #C42B1C;
  --red-hover: #A12115;
  --amber-warm: #D97706;
  --ink: #0F1B2D;
  --ink-muted: #3B4D66;
  --border: #CBD5E4;
  --border-strong: #94A8C4;
  --ok-bg: #E7F6EC;
  --ok-ink: #14532D;
}
```

## 3. Type Trio (No Inter/Roboto Display)
- **Display:** `Outfit` (600, 700, tracking `-0.025em`, line-height `1.08`)
- **Body:** `Source Sans 3` (400, 600, 700, 16px-18px base, line-height `1.55`)
- **Mono (data, phone numbers, licenses, prices only):** `JetBrains Mono` (500, 600, `font-variant-numeric: tabular-nums`)

## 4. Conscious Deviation (Declared Out Loud per 10k-Websites Creative License)
- The user requested the 10k-website scroll-driven moveable imagery **mainly for mobile**. Rather than shipping a heavy 15MB MP4 that phones skip, the hero uses a vertical 9:16 3-keyframe sequence (`hero-1.webp`, `hero-2.webp`, `hero-3.webp`, ~50-80 KB each) scrubbed by a `dt`-normalized `lerp` rAF loop with delta-gated DOM writes, four-layer contrast scrims, and live `prefers-reduced-motion: reduce` gating that pins directly to the final warm state with zero scroll drives.
- Trade-appropriate Blue (`#16478E`) and Red (`#C42B1C`) anchor the cooling/trust and heating/urgent-call roles, with `#C42B1C` reserved for the primary click-to-call emergency CTA and heating highlights.

## 5. Scroll Hero Band Map (Starting Points, Validated via Playwright Flick Test)
| Band | Scroll Range | Scene State | Copy (Verbatim) | Entrance |
|---|---|---|---|---|
| 1 | `0.00` to `0.34` | `hero-1.webp`: cold winter night, dark house, unmarked van approaching | "No heat at 11 PM? A licensed Denver tech is rolling." | Load settle + word rise |
| 2 | `0.36` to `0.68` | `hero-2.webp`: van in driveway, porch and living room glow warm amber | "Written price before work starts. Never a sales quota." | Horizontal grid snap |
| 3 | `0.70` to `1.00` | `hero-3.webp`: close warm glow on home arrival | "Heat, cooling, and plumbing fixed right on the first visit." | Staged rise into CTA settle |

## 6. Signature Interactive Moments
1. **Scroll-Choreographed 3-Keyframe Hero (`10k-websites`)** with self-drawing SVG thermal/water line and subtle falling-snow canvas/CSS particles paused offscreen and on hidden tabs.
2. **Draggable Before & After Comparison Sliders** (touch + pointer + keyboard range input) on the pixel-locked Water Heater Replacement and High-Efficiency Furnace Retrofit pairs.
3. **Interactive Emergency Triage & Online Dispatch Scheduler** (short mobile form: Name, Phone, Issue, Address, Preferred Time + ServiceTitan / Jobber / Housecall Pro dispatch preview + live text-us drawer + honeypot spam field).

## 7. Multi-Page Local SEO Architecture (`site/`)
- `/` (`index.html`), `/services/`, `/services/ac-repair/`, `/services/furnace-install/`, `/services/water-heater/`, `/services/drain-cleaning/`, `/services/leak-detection/`, `/services/repiping/`
- `/areas/denver/`, `/areas/aurora/`, `/areas/lakewood/`, `/areas/littleton/`
- `/emergency/`, `/financing/`, `/plans/`, `/about/`, `/reviews/`, `/gallery/`, `/blog/`, `/faq/`, `/contact/`, `/privacy/`, `/terms/`
- `/sitemap.xml`, `/robots.txt`
- JSON-LD `HVACBusiness` / `Plumber` / `Service` / `Review` / `FAQPage` schema on relevant pages, GA4 / CallRail / Meta Pixel data-layer integration hooks (`window.dataLayer`).

## 8. Copy Gate
Zero em dashes anywhere. Zero stock words (`leverage`, `seamless`, `empower`, `unlock`, `robust`, `actionable`, `data-driven`, `solutions`, `testament`, `landscape`, `delve`, `elevate`). No kickers/eyebrows above headings. Verified by automated grep before completion.
