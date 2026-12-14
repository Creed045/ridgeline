import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AREAS, BLOG_POSTS, BRAND, GENERAL_FAQS, REVIEWS, SERVICES } from "./content.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SITE = join(ROOT, "site");
const VARIANTS_DIR = join(ROOT, "review", "variants");

const ICONS = {
  phone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  flame: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-3.5-2.5-6-6-8.5z"/><path d="M8.5 14.5A3.5 3.5 0 0 0 12 18"/></svg>`,
  drop: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  chat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  arrows: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9l-3 3 3 3M16 9l3 3-3 3"/></svg>`,
  check: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16478E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`,
};

const BRAND_LOGO_SVG = `<svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="9" fill="#0B1526"/>
  <path d="M7 23L15.5 11.5L21.5 19L25.5 14L29 23H7Z" fill="#16478E"/>
  <path d="M11 26.5H25" stroke="#C42B1C" stroke-width="3" stroke-linecap="round"/>
  <circle cx="25.5" cy="10.5" r="2.5" fill="#D97706"/>
</svg>`;

const FAVICON_DATA = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="9" fill="#0B1526"/><path d="M7 23L15.5 11.5L21.5 19L25.5 14L29 23H7Z" fill="#16478E"/><path d="M11 26.5H25" stroke="#C42B1C" stroke-width="3" stroke-linecap="round"/></svg>`
)}`;

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("`", "&#96;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

const SUPABASE_ORIGIN = "https://agiyhuaigqrcmccbdgzw.supabase.co";

const META_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  `connect-src 'self' ${SUPABASE_ORIGIN}`,
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "manifest-src 'self'",
].join("; ");

function prefixFor(depth) {
  return depth === 0 ? "" : "../".repeat(depth);
}

function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["HVACBusiness", "Plumber"],
    name: BRAND.name,
    telephone: "+1-303-555-0194",
    priceRange: "$$",
    url: BRAND.domainPlaceholder,
    image: `${BRAND.domainPlaceholder}/assets/og-image.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "2140 W Evans Ave, Suite B",
      addressLocality: "Denver",
      addressRegion: "CO",
      postalCode: "80223",
      addressCountry: "US",
    },
    areaServed: AREAS.map((a) => ({ "@type": "City", name: `${a.city}, CO` })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "642",
    },
  };
}

function bookingSection(p, defaultIssue = "No Heat / Furnace Repair (Emergency)") {
  const options = [
    "No Heat / Furnace Repair (Emergency)",
    "Burst Pipe / Active Water Leak (Emergency)",
    "AC Not Cooling / Frozen Coil",
    "Water Heater Replacement Quote",
    "Main Sewer / Drain Cleaning",
    "Whole-Home Repiping Estimate",
    "$79 Seasonal Tune-Up Coupon",
    "Annual Comfort & Pipe Plan ($19/mo)",
  ];
  return `
  <section id="book" class="section section-white">
    <div class="container">
      <h2>Book Online or Request a Written Quote</h2>
      <p class="section-lead">Takes 30 seconds on your phone. Pick your window and get a text confirmation with your licensed tech's name before arrival.</p>
      <div class="booking-grid">
        <form class="booking-form" data-booking-form novalidate>
          <input class="hp-field" type="text" name="company_website" maxlength="120" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <div class="field-row two">
            <div class="field">
              <label for="bk-name">Full Name</label>
              <input id="bk-name" name="name" type="text" maxlength="80" autocomplete="name" placeholder="Jordan Taylor" required />
              <p class="field-error" data-err="name" role="alert"></p>
            </div>
            <div class="field">
              <label for="bk-phone">Mobile Phone</label>
              <input id="bk-phone" name="phone" type="tel" inputmode="tel" maxlength="24" autocomplete="tel" placeholder="(303) 555-0142" required />
              <p class="field-error" data-err="phone" role="alert"></p>
            </div>
          </div>
          <div class="field">
            <label for="bk-issue">What do you need help with?</label>
            <select id="bk-issue" name="issue">
              ${options
                .map(
                  (o) =>
                    `<option value="${esc(o)}"${o === defaultIssue ? " selected" : ""}>${esc(o)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field-row two">
            <div class="field">
              <label for="bk-address">Denver Metro Address or ZIP</label>
              <input id="bk-address" name="address" type="text" maxlength="140" autocomplete="street-address" placeholder="80209 or 1420 S Gaylord St" required />
              <p class="field-error" data-err="address" role="alert"></p>
            </div>
            <div class="field">
              <label for="bk-time">Preferred Arrival Window</label>
              <select id="bk-time" name="time">
                <option value="ASAP (24/7 Emergency Dispatch)">ASAP (24/7 Emergency Dispatch)</option>
                <option value="Today, 1:00 PM to 3:00 PM">Today, 1:00 PM to 3:00 PM</option>
                <option value="Today, 4:00 PM to 6:00 PM">Today, 4:00 PM to 6:00 PM</option>
                <option value="Tomorrow, 8:00 AM to 10:00 AM">Tomorrow, 8:00 AM to 10:00 AM</option>
                <option value="Tomorrow, 11:00 AM to 1:00 PM">Tomorrow, 11:00 AM to 1:00 PM</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="bk-crm">Dispatch Software Connector (Live Site Preview)</label>
            <select id="bk-crm" name="crm">
              <option value="ServiceTitan Dispatch Webhook">ServiceTitan Online Booking</option>
              <option value="Jobber Client Request Sync">Jobber Scheduling</option>
              <option value="Housecall Pro Instant Dispatch">Housecall Pro Dispatch</option>
            </select>
          </div>
          <button type="submit" class="btn btn-red btn-full">Request Confirmed Arrival Window</button>
          <div class="form-status" role="status" aria-live="polite"></div>
          <p class="u-s54">
            Need an immediate human? Call <a href="${BRAND.phoneHref}" class="mono u-s32">${BRAND.phoneDisplay}</a> or <a href="mailto:${BRAND.email}">email dispatch directly</a>. Submissions save directly to our RLS-protected Supabase dispatch queue.
          </p>
        </form>

        <aside class="crm-box" aria-label="Dispatch and Supabase CRM integration status">
          <h3 class="u-s48">Live Dispatch &amp; Supabase CRM</h3>
          <p class="u-s46">
            Every booking and SMS request writes straight into Supabase Postgres with Row Level Security enabled, ready for ServiceTitan, Jobber, or Housecall Pro webhooks.
          </p>
          <pre id="crm-preview-json">{
  "status": "connected",
  "database": "Supabase Postgres (RLS write-only for public leads)",
  "dispatch": "ServiceTitan / Jobber / Housecall Pro Ready",
  "serviceBoundary": "22 miles around Denver, CO"
}</pre>
          <div class="u-s36">
            <a href="${BRAND.phoneHref}" class="btn btn-red" data-track="booking_aside_call">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
            <button type="button" class="btn btn-ghost-light" data-open-sms>${ICONS.chat} Text Us</button>
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

function layout({
  depth = 0,
  title,
  description,
  canonicalPath,
  navKey = "",
  schemas = [],
  bodyHtml,
  preloadHero = false,
}) {
  const p = prefixFor(depth);
  const allSchemas = [localBusinessSchema(), ...schemas];
  const navItems = [
    { key: "services", label: "Services", href: `${p}services/` },
    { key: "emergency", label: "24/7 Emergency", href: `${p}emergency/` },
    { key: "areas", label: "Areas", href: `${p}areas/denver/` },
    { key: "plans", label: "Plans & Offers", href: `${p}plans/` },
    { key: "reviews", label: "Reviews", href: `${p}reviews/` },
    { key: "contact", label: "Book Online", href: `${p}contact/` },
  ];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="${META_CSP}" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#0B1526" />
  <link rel="icon" href="${FAVICON_DATA}" />
  <!-- DEPLOY STEP: replace placeholder domain with live HTTPS URL before deploy -->
  <link rel="canonical" href="${BRAND.domainPlaceholder}${canonicalPath}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${BRAND.domainPlaceholder}${canonicalPath}" />
  <meta property="og:image" content="${BRAND.domainPlaceholder}/assets/og-image.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" referrerpolicy="no-referrer" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" referrerpolicy="no-referrer" />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Outfit:wght@600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet" crossorigin="anonymous" referrerpolicy="no-referrer" />
  ${preloadHero ? `<link rel="preload" as="image" href="${p}assets/hero-1.webp" type="image/webp" fetchpriority="high" />` : ""}
  <link rel="stylesheet" href="${p}assets/styles.css" />
  ${allSchemas
    .map((s) => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
    .join("\n  ")}
</head>
<body>
  <div class="env-bg" aria-hidden="true"></div>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header">
    <div class="emergency-bar">
      <div class="container emergency-bar-inner">
        <span><span class="pulse-dot" aria-hidden="true"></span>Burst pipe? No heat? Call now, 24/7</span>
        <a href="${BRAND.phoneHref}" class="mono" data-track="emergency_banner">${BRAND.phoneDisplay}</a>
      </div>
    </div>
    <div class="container header-main">
      <a class="brand-link" href="${p}index.html">
        ${BRAND_LOGO_SVG}
        <span class="brand-text">
          <span class="brand-name">${BRAND.shortName}</span>
          <span class="brand-sub">HVAC &amp; Plumbing</span>
        </span>
      </a>

      <nav class="desktop-nav" aria-label="Main navigation">
        ${navItems
          .map(
            (n) =>
              `<a href="${n.href}"${navKey === n.key ? ' aria-current="page"' : ""}>${n.label}</a>`
          )
          .join("")}
      </nav>

      <div class="header-controls">
        <a href="${BRAND.phoneHref}" class="header-call-btn mono" data-track="sticky_header" aria-label="Call Ridgeline now at ${BRAND.phoneDisplay}">
          ${ICONS.phone} <span>${BRAND.phoneDisplay}</span>
        </a>
        <button type="button" id="menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open navigation menu">
          ${ICONS.menu}
        </button>
      </div>
    </div>

    <nav id="mobile-drawer" class="mobile-drawer" aria-label="Mobile menu">
      <div class="container mobile-drawer-links">
        <a href="${p}services/">All Services</a>
        <a href="${p}emergency/">24/7 Emergency</a>
        <a href="${p}areas/denver/">Service Areas</a>
        <a href="${p}financing/">Financing &amp; Coupons</a>
        <a href="${p}plans/">Maintenance Plan</a>
        <a href="${p}gallery/">Before &amp; After</a>
        <a href="${p}about/">About &amp; Licenses</a>
        <a href="${p}reviews/">Reviews</a>
        <a href="${p}blog/">Guides &amp; Tips</a>
        <a href="${p}faq/">FAQ</a>
        <a href="${p}contact/">Book Online</a>
      </div>
    </nav>
  </header>

  <main id="main" tabindex="-1">
    ${bodyHtml}
  </main>

  <div id="cookie-bar" class="cookie-bar" role="region" aria-label="Cookie notice">
    <div class="container cookie-bar-inner">
      <span>Essential cookies and call-tracking hooks (GA4 / CallRail ready) keep dispatch metrics accurate. <a class="u-s06" href="${p}privacy/">Privacy Policy</a>.</span>
      <button type="button" id="cookie-accept" class="btn btn-blue u-s60">Got It</button>
    </div>
  </div>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="u-s14">
            ${BRAND_LOGO_SVG}
            <strong class="u-s07">${BRAND.name}</strong>
          </div>
          <p class="u-s49">${BRAND.address}</p>
          <p class="u-s47"><a href="${BRAND.phoneHref}" class="mono u-s34" data-track="footer_phone">${BRAND.phoneDisplay}</a> · Open 24/7</p>
          <p class="mono u-s53">${BRAND.licenses}</p>
        </div>

        <div>
          <h3>Services</h3>
          <ul>
            ${SERVICES.map((s) => `<li><a href="${p}services/${s.slug}/">${s.shortTitle}</a></li>`).join("")}
          </ul>
        </div>

        <div>
          <h3>Service Areas</h3>
          <ul>
            ${AREAS.map((a) => `<li><a href="${p}areas/${a.slug}/">${a.city}, CO</a></li>`).join("")}
            <li><a href="${p}emergency/">24/7 Emergency Dispatch</a></li>
            <li><a href="${p}plans/">Comfort &amp; Pipe Plan</a></li>
          </ul>
        </div>

        <div>
          <h3>Company &amp; Info</h3>
          <ul>
            <li><a href="${p}about/">About &amp; Licenses</a></li>
            <li><a href="${p}reviews/">Customer Reviews</a></li>
            <li><a href="${p}gallery/">Before &amp; After Gallery</a></li>
            <li><a href="${p}financing/">Financing &amp; Coupons</a></li>
            <li><a href="${p}blog/">Homeowner Guides</a></li>
            <li><a href="${p}faq/">FAQ</a></li>
            <li><a href="${p}privacy/">Privacy Policy</a></li>
            <li><a href="${p}terms/">Terms &amp; Disclosures</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>Fictional portfolio demonstration brand for Denver HVAC &amp; Plumbing. Sample phone number and license identifiers shown for layout demonstration.</span>
        <span>Service boundary: 22-mile radius around Denver, CO.</span>
        <span>Before/after photos: Editor B, brianc, photofarmer (CC BY 2.0, Flickr); Wtshymanski (CC BY-SA 4.0, Wikimedia Commons).</span>
      </div>
    </div>
  </footer>

  <div class="mobile-sticky-bar" role="region" aria-label="Quick contact actions">
    <a href="${BRAND.phoneHref}" class="btn btn-red" data-track="mobile_bottom_call">${ICONS.phone} Call Now</a>
    <button type="button" class="btn btn-outline" data-open-sms>${ICONS.chat} Text Us</button>
    <a href="${p}contact/#book" class="btn btn-blue">${ICONS.calendar} Book</a>
  </div>

  <button type="button" class="btn btn-blue sms-fab" data-open-sms aria-label="Open text dispatch drawer">
    ${ICONS.chat} Text Dispatch
  </button>

  <aside id="sms-drawer" class="sms-drawer" aria-label="Text us for fast HVAC or plumbing help">
    <div class="u-s20">
      <strong class="u-s25">Text a Denver Dispatcher</strong>
      <button type="button" id="sms-close" class="btn btn-outline u-s59" aria-label="Close text drawer">Close</button>
    </div>
    <p class="u-s45">Prefer texting over a phone call? Send your number and issue for a quick written reply.</p>
    <form class="u-s21" id="sms-form" novalidate>
      <input class="hp-field" type="text" name="sms_company" maxlength="120" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <div class="field">
        <label for="sms-phone">Your Mobile Number</label>
        <input id="sms-phone" name="sms_phone" type="tel" inputmode="tel" maxlength="24" autocomplete="tel" placeholder="(303) 555-0199" required />
      </div>
      <div class="field">
        <label for="sms-msg">Short Message</label>
        <input id="sms-msg" name="sms_msg" type="text" maxlength="200" placeholder="Water heater leaking in basement" />
      </div>
      <button type="submit" class="btn btn-blue btn-full">Start Text Thread</button>
      <p class="u-s55" id="sms-status" role="status" aria-live="polite"></p>
    </form>
  </aside>

  <script src="${p}assets/app.js" defer></script>
</body>
</html>`;
}

function buildHeroVariant(variant) {
  if (variant === "B") {
    return `
    <section class="split-hero">
      <div class="container split-hero-grid">
        <div>
          <div class="hero-chip-row u-s35">
            <span class="chip">${ICONS.star} 4.9 Google (642 Reviews)</span>
            <span class="chip mono">Licensed &amp; Insured · Denver</span>
          </div>
          <h1>24/7 Heating, AC &amp; Plumbing Fixed Right in Denver.</h1>
          <p>Written flat-rate quotes before any wrench turns. Background-checked local technicians with zero sales quotas, arriving inside a 2-hour window.</p>
          <div class="hero-cta-group u-s35">
            <a href="${BRAND.phoneHref}" class="btn btn-red" data-track="hero_b_call">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
            <a href="#book" class="btn btn-ghost-light">${ICONS.calendar} Book Online (30s)</a>
          </div>
          <div class="u-s18">
            <button type="button" class="chip u-s12" data-hero-toggle="night" aria-pressed="true">24/7 Night Emergency</button>
            <button type="button" class="chip u-s12" data-hero-toggle="day" aria-pressed="false">Daytime AC &amp; Plumbing</button>
          </div>
        </div>
        <div class="split-media-frame">
          <img class="u-s62" src="assets/van-night.webp" data-hero-photo="night" alt="Unmarked service van parked outside a snowy Denver home at night with porch light on" fetchpriority="high" />
          <img class="u-s61" src="assets/ac-service.webp" data-hero-photo="day" alt="Licensed Denver HVAC technician checking outdoor condenser gauges" loading="lazy" />
        </div>
      </div>
    </section>`;
  }

  const compactClass = variant === "C" ? " variant-compact" : "";
  const bands =
    variant === "C"
      ? [
          {
            idx: 1,
            start: "0.00",
            end: "0.40",
            headline: "24/7 HVAC & Plumbing in Denver. Fixed Right Tonight.",
            sub: "Written price before work starts. Licensed local techs rolling now across Denver Metro.",
            cta: true,
          },
          {
            idx: 2,
            start: "0.35",
            end: "0.72",
            headline: "Van in Your Driveway. Zero Sales Quotas.",
            sub: "We repair first, show you the real fault, and email every itemized quote so you never feel pressured.",
            cta: false,
          },
          {
            idx: 3,
            start: "0.67",
            end: "1.00",
            headline: "Warm Rooms, Hot Water, Back to Normal.",
            sub: "2-year parts and workmanship guarantee on every heating, AC, drain, and water heater call.",
            cta: true,
          },
        ]
      : [
          {
            idx: 1,
            start: "0.00",
            end: "0.38",
            headline: "No Heat at 11 PM? A Licensed Denver Tech Is Rolling.",
            sub: "Same-day heating, AC, and emergency plumbing across Denver, Aurora, Lakewood, and Littleton.",
            cta: true,
          },
          {
            idx: 2,
            start: "0.33",
            end: "0.70",
            headline: "Written Price Before Work Starts. Never a Sales Quota.",
            sub: "We fix what broke, explain your options in plain English, and leave you a clear written quote.",
            cta: false,
          },
          {
            idx: 3,
            start: "0.65",
            end: "1.00",
            headline: "Heat, Cooling & Plumbing Fixed on the First Visit.",
            sub: "Stocked Denver service trucks, 4.9-star local reviews, and a 2-year workmanship guarantee.",
            cta: true,
          },
        ];

  return `
  <section class="scrub-hero${compactClass}" data-scrub-hero aria-label="Scroll-driven Denver HVAC and plumbing arrival story">
    <div class="scrub-stage">
      <div class="scrub-frames" aria-hidden="true">
        <img class="scrub-frame" data-frame="1" src="assets/hero-1.webp" alt="" width="900" height="1600" fetchpriority="high" />
        <img class="scrub-frame" data-frame="2" src="assets/hero-2.webp" alt="" width="900" height="1600" />
        <img class="scrub-frame" data-frame="3" src="assets/hero-3.webp" alt="" width="900" height="1600" />
      </div>
      <div class="hero-scrim-base" aria-hidden="true"></div>
      <canvas class="hero-3d-canvas" aria-hidden="true"></canvas>

      <div class="container scrub-overlay">
        <div class="hero-chip-row">
          <span class="chip">${ICONS.star} 4.9 Google · 642 Denver Reviews</span>
          <span class="chip mono">CO #MP-0024189 · 24/7 Dispatch</span>
        </div>

        <div class="hero-bands">
          ${bands
            .map(
              (b) => `
          <div class="band${b.idx === 1 ? " is-active" : ""}" data-band="${b.idx}" data-start="${b.start}" data-end="${b.end}">
            ${
              b.idx === 1
                ? `<h1 data-split>${esc(b.headline)}</h1>`
                : `<p class="band-headline" data-split>${esc(b.headline)}</p>`
            }
            <p class="band-sub">${esc(b.sub)}</p>
            ${
              b.cta
                ? `<div class="hero-cta-group">
                    <a href="${BRAND.phoneHref}" class="btn btn-red" data-track="hero_band_${b.idx}_call">${ICONS.phone} Call ${BRAND.phoneDisplay} Now</a>
                    <a href="#book" class="btn btn-ghost-light">${ICONS.calendar} Book Online (30s)</a>
                   </div>`
                : `<div class="hero-cta-group">
                    <a href="${BRAND.phoneHref}" class="btn btn-red" data-track="hero_band_${b.idx}_call">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
                   </div>`
            }
          </div>`
            )
            .join("")}
        </div>

        <div class="hero-progress-bar" aria-hidden="true">
          <div class="progress-track"><div class="progress-fill"></div></div>
          <span class="scroll-cue">Scroll to watch warmth return</span>
        </div>
      </div>
    </div>
  </section>
  <svg class="thermal-divider" viewBox="0 0 1200 36" preserveAspectRatio="none" aria-hidden="true">
    <path class="thermal-line" d="M0 18 Q 150 4, 300 18 T 600 18 T 900 18 T 1200 18" fill="none" stroke="url(#thermGrad)" stroke-width="3" />
    <defs>
      <linearGradient id="thermGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#3B82F6"/>
        <stop offset="55%" stop-color="#D97706"/>
        <stop offset="100%" stop-color="#C42B1C"/>
      </linearGradient>
    </defs>
  </svg>`;
}

function buildHomeBody(variant = "C") {
  const hvacServices = SERVICES.filter((s) => s.trade === "hvac");
  const plumbingServices = SERVICES.filter((s) => s.trade === "plumbing");

  return `
  ${buildHeroVariant(variant)}

  <section class="trust-ribbon" aria-label="Licenses, ratings, and guarantees">
    <div class="container">
      <div class="trust-grid">
        <div class="trust-item tilt-3d" data-depth-card>
          <span class="u-s09">${ICONS.shield}</span>
          <div><strong>Licensed &amp; Insured</strong><span class="mono">#MP-0024189 · #MC-0041822</span></div>
        </div>
        <div class="trust-item tilt-3d" data-depth-card>
          <span class="u-s08">${ICONS.star}</span>
          <div><strong>4.9 Google · 4.8 Yelp</strong><span>642+ Verified Local Reviews</span></div>
        </div>
        <div class="trust-item tilt-3d" data-depth-card>
          <span class="u-s11">${ICONS.clock}</span>
          <div><strong>24/7 Emergency Techs</strong><span>2-Hr Arrival Window</span></div>
        </div>
        <div class="trust-item tilt-3d" data-depth-card>
          <span class="u-s09">${ICONS.shield}</span>
          <div><strong>Background Checked</strong><span>Upfront Written Guarantee</span></div>
        </div>
      </div>
      <div class="brand-certs">
        <span>Certified &amp; Trained On:</span>
        <span class="cert-pill">NATE Certified</span>
        <span class="cert-pill">BBB A+ Accredited</span>
        <span class="cert-pill">Carrier</span>
        <span class="cert-pill">Trane</span>
        <span class="cert-pill">Lennox</span>
        <span class="cert-pill">Rheem</span>
        <span class="cert-pill">EPA Section 608</span>
      </div>
    </div>
  </section>

  <section class="section reveal">
    <div class="container">
      <h2 class="reveal-part">What Stopped Working Today?</h2>
      <p class="section-lead reveal-part">Pick heating/cooling or plumbing to see honest price ranges and book the right stocked truck.</p>

      <div class="triage-tabs" role="tablist" aria-label="Filter urgent problems by trade">
        <button type="button" class="triage-tab tab-hvac" role="tab" aria-selected="true" data-triage-tab="hvac">${ICONS.flame} Heating &amp; Cooling</button>
        <button type="button" class="triage-tab tab-plumbing" role="tab" aria-selected="false" data-triage-tab="plumbing">${ICONS.drop} Plumbing &amp; Drains</button>
      </div>

      <div class="problem-list" data-triage-panel="hvac" role="tabpanel">
        ${hvacServices
          .map(
            (s) => `
          <a class="problem-row tilt-3d" data-depth-card href="services/${s.slug}/">
            <div>
              <h3>${esc(s.shortTitle)}</h3>
              <p>${esc(s.summary)}</p>
            </div>
            <span class="price-tag urgent">${esc(s.priceRange)}</span>
          </a>`
          )
          .join("")}
        <a class="problem-row tilt-3d" data-depth-card href="emergency/">
          <div>
            <h3>24/7 Emergency No-Heat Dispatch</h3>
            <p>Furnace dead, breaker tripping, or carbon monoxide alarm? Reach our live on-call Denver dispatcher now.</p>
          </div>
          <span class="price-tag urgent">24/7 On-Call · $0 Diagnostic w/ Repair</span>
        </a>
      </div>

      <div class="problem-list" data-triage-panel="plumbing" role="tabpanel" hidden>
        ${plumbingServices
          .map(
            (s) => `
          <a class="problem-row tilt-3d" data-depth-card href="services/${s.slug}/">
            <div>
              <h3>${esc(s.shortTitle)}</h3>
              <p>${esc(s.summary)}</p>
            </div>
            <span class="price-tag">${esc(s.priceRange)}</span>
          </a>`
          )
          .join("")}
      </div>
    </div>
  </section>

  <section class="section section-white reveal" aria-label="Interactive before and after installations">
    <div class="container">
      <h2 class="reveal-part">Slide to Inspect Our Real Installation Standard</h2>
      <p class="section-lead reveal-part">Drag the handle left or right (or use arrow keys) to compare the corroded, unsafe units we pull out with the clean, code-compliant installations we leave behind.</p>

      <div class="ba-stack">
        <figure class="ba-figure">
          <div class="ba-slider" data-ba-slider>
            <img class="ba-img" src="assets/wh-before.webp" alt="Leaking residential tank water heater leaning beside a wet brick basement wall with water streaming down the tank" width="960" height="720" loading="lazy" />
            <div class="ba-after-wrap">
              <img class="ba-img" src="assets/wh-after.webp" alt="Newly installed residential gas water heater secured with dual galvanized seismic straps, yellow flex gas connector, and shutoff valve" width="960" height="720" loading="lazy" />
            </div>
            <span class="ba-label after">After</span>
            <span class="ba-label before">Before</span>
            <div class="ba-divider" aria-hidden="true"></div>
            <div class="ba-handle" aria-hidden="true">${ICONS.arrows}</div>
            <input class="ba-range" type="range" min="5" max="95" value="52" aria-label="Compare before and after water heater replacement" />
          </div>
          <figcaption class="ba-caption">
            <strong>Residential Gas Water Heater Replacement · Before &amp; After</strong>
            <span>From a leaning, actively leaking basement tank to a clean code-compliant gas tank with dual seismic straps, shutoff valve, and new flex gas connector.</span>
          </figcaption>
        </figure>

        <figure class="ba-figure">
          <div class="ba-slider" data-ba-slider>
            <img class="ba-img" src="assets/furnace-before.webp" alt="Aging green basement heating unit with rusted pipes, wire mesh guard, wet concrete floor, and catch bucket" width="960" height="720" loading="lazy" />
            <div class="ba-after-wrap">
              <img class="ba-img" src="assets/furnace-after.webp" alt="Modern high-efficiency condensing gas furnace with twin white PVC intake and exhaust vents, galvanized plenum, and condensate line" width="960" height="720" loading="lazy" />
            </div>
            <span class="ba-label after">After</span>
            <span class="ba-label before">Before</span>
            <div class="ba-divider" aria-hidden="true"></div>
            <div class="ba-handle" aria-hidden="true">${ICONS.arrows}</div>
            <input class="ba-range" type="range" min="5" max="95" value="52" aria-label="Compare before and after high-efficiency furnace replacement" />
          </div>
          <figcaption class="ba-caption">
            <strong>High-Efficiency Condensing Furnace Upgrade · Before &amp; After</strong>
            <span>From an aging, leaking basement heating unit to a sealed-combustion condensing gas furnace with twin PVC venting, galvanized plenum, and condensate drain.</span>
          </figcaption>
        </figure>
      </div>

      <div class="u-s39">
        <a href="gallery/" class="inline-link">See Full Before &amp; After Gallery &amp; Job Specs</a>
      </div>
    </div>
  </section>

  <section class="section reveal">
    <div class="container services-split">
      <div>
        <h2 class="reveal-part">Every Trade Page, Priced Honestly Upfront</h2>
        <p class="section-lead reveal-part">No vague "call for pricing" runaround. Tap any service for symptoms, our step-by-step process, and Denver cost ranges.</p>
        <div class="u-s15">
          <a href="services/" class="btn btn-blue">Open Services Hub</a>
          <a href="blog/" class="btn btn-outline">Read Homeowner Guides</a>
        </div>
      </div>

      <div class="service-line-list">
        ${SERVICES.map(
          (s) => `
          <article class="service-line">
            <div class="service-line-head">
              <h3><a href="services/${s.slug}/">${esc(s.shortTitle)}</a></h3>
              <span class="price-tag">${esc(s.turnaround)}</span>
            </div>
            <p>${esc(s.summary)}</p>
            <span class="mono u-s27">${esc(s.priceRange)}</span>
            <div class="service-actions">
              <a href="services/${s.slug}/" class="inline-link">Read Process &amp; Cost Guide</a>
              <a href="#book" class="inline-link red" data-prefill-issue="${esc(s.shortTitle)}">Book This Service</a>
            </div>
          </article>`
        ).join("")}
      </div>
    </div>
  </section>

  <section class="section section-white reveal">
    <div class="container">
      <h2 class="reveal-part">Seasonal Offers, Financing &amp; Annual Protection</h2>
      <p class="section-lead reveal-part">Prevent Colorado freeze bursts and July AC breakdowns, or spread major replacements over low monthly payments.</p>

      <div class="offer-layout">
        <div class="coupon-box tilt-3d" data-depth-card>
          <div class="u-s19">
            <span class="coupon-price">$79</span>
            <span class="mono u-s26">SEASONAL SPECIAL</span>
          </div>
          <h3 class="u-s51">28-Point Furnace or AC Tune-Up + Water Pressure Check</h3>
          <p class="u-s50">Includes coil wash or combustion CO safety test, capacitor &amp; amp draw measurements, condensate flush, and a free home water-pressure reading. No upsell script.</p>
          <div class="u-s16">
            <a href="#book" class="btn btn-red" data-prefill-issue="$79 Seasonal Tune-Up Coupon">Claim $79 Tune-Up</a>
            <a href="financing/" class="btn btn-outline">0% APR Financing Calculator</a>
          </div>
        </div>

        <div class="plan-box tilt-3d" data-depth-card>
          <span class="mono u-s29">$19 / MONTH OR $199 / YEAR</span>
          <h3 class="u-s52">Ridgeline Comfort &amp; Pipe Plan</h3>
          <ul>
            <li>Spring AC prep + fall furnace safety inspection included</li>
            <li>Annual water heater flush &amp; main shutoff valve test</li>
            <li>$0 diagnostic fee on emergency calls + 15% off repairs</li>
            <li>Front-of-line priority during Denver cold snaps and heatwaves</li>
          </ul>
          <a href="plans/" class="btn btn-ghost-light u-s43">View Residential &amp; Commercial Plans</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section reveal">
    <div class="container story-grid">
      <div class="story-photo">
        <img src="assets/team.webp" alt="Three licensed Ridgeline HVAC and plumbing technicians standing beside a white service van in Colorado" width="960" height="720" loading="lazy" />
      </div>
      <div>
        <h2 class="reveal-part">Locally Owned in Denver for 18 Years. Zero Private-Equity Sales Quotas.</h2>
        <p class="section-lead reveal-part">Homeowners are tired of big chains sending commissioned salespeople during a no-heat emergency. We run plain white stocked trucks staffed by licensed craftspeople.</p>
        <ul class="promise-list">
          <li>${ICONS.check}<span><strong>Written quote you keep:</strong> Parts and labor explained clearly before work starts, emailed to you with zero sign-today pressure.</span></li>
          <li>${ICONS.check}<span><strong>Repair-first diagnostics:</strong> We fix a $220 capacitor or leaking valve instead of pushing a $10,000 replacement.</span></li>
          <li>${ICONS.check}<span><strong>Residential &amp; Commercial:</strong> Homes, townhomes, restaurants, offices, and rooftop RTU maintenance across Denver Metro.</span></li>
        </ul>
        <div class="u-s17">
          <a href="about/" class="btn btn-blue">Meet Our Licensed Team</a>
          <a href="faq/" class="btn btn-outline">Read Honest FAQs</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-navy">
    <div class="container">
      <h2>Local Denver Metro Dispatch Areas</h2>
      <p class="section-lead">Zero travel surcharge within 22 miles of central Denver. Open your city page for local housing and pipe notes.</p>
      <div class="area-links">
        ${AREAS.map(
          (a) => `
          <a class="area-link" href="areas/${a.slug}/">
            <strong>${esc(a.city)}, CO</strong>
            <span>Avg arrival: ${esc(a.avgArrival)}</span>
          </a>`
        ).join("")}
      </div>
    </div>
  </section>

  <section class="section reveal">
    <div class="container">
      <h2 class="reveal-part">Verified Feedback Across Google, Yelp &amp; Facebook</h2>
      <div class="review-summary reveal-part">
        <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Google 4.9 (418)</span>
        <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Yelp 4.8 (126)</span>
        <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Facebook 4.9 (98)</span>
      </div>
      <div class="review-feed">
        ${REVIEWS.slice(0, 3)
          .map(
            (r) => `
          <article class="review-item">
            <blockquote>"${esc(r.quote)}"</blockquote>
            <div class="review-meta"><strong>${esc(r.name)}</strong> · ${esc(r.location)} · ${esc(r.platform)} (${esc(r.trade)})</div>
          </article>`
          )
          .join("")}
      </div>
      <div class="u-s38">
        <a href="reviews/" class="inline-link">Read All Customer Reviews</a>
      </div>
    </div>
  </section>

  ${bookingSection("")}
  `;
}

function writePage(relPath, html) {
  const full = join(SITE, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, "utf8");
}

function buildAll(winnerVariant = "C") {
  /* 1. Home page + 3 Playwright tournament variants (variants kept outside deploy folder in review/variants/ or symlinked assets) */
  const homeHtml = layout({
    depth: 0,
    title: `24/7 HVAC & Plumbing in Denver | ${BRAND.name}`,
    description: `Fast 24/7 emergency AC repair, furnace installation, water heater replacement, and plumbing in Denver, CO. Licensed techs, written upfront quotes, call ${BRAND.phoneDisplay}.`,
    canonicalPath: "/",
    navKey: "home",
    preloadHero: true,
    bodyHtml: buildHomeBody(winnerVariant),
  });
  writePage("index.html", homeHtml);

  /* Write 3 variants into review/variants/ (outside site/) with relative paths pointing to ../../site/assets/ for Playwright tournament */
  mkdirSync(VARIANTS_DIR, { recursive: true });
  for (const v of ["A", "B", "C"]) {
    const html = layout({
      depth: 0,
      title: `Variant ${v} | ${BRAND.name}`,
      description: `Playwright hero candidate ${v}`,
      canonicalPath: "/",
      preloadHero: true,
      bodyHtml: buildHomeBody(v),
    })
      .replaceAll('href="assets/', 'href="../../site/assets/')
      .replaceAll('src="assets/', 'src="../../site/assets/');
    writeFileSync(join(VARIANTS_DIR, `variant-${v.toLowerCase()}.html`), html, "utf8");
  }

  /* 2. Services Hub */
  writePage(
    "services/index.html",
    layout({
      depth: 1,
      title: `HVAC & Plumbing Services in Denver | ${BRAND.name}`,
      description: "Full heating, air conditioning, water heater, drain cleaning, leak detection, and repiping services in Denver Metro with transparent starting prices.",
      canonicalPath: "/services/",
      navKey: "services",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Services</span></nav>
          <h1>Denver HVAC &amp; Plumbing Services</h1>
          <p>Every repair and installation backed by licensed technicians, itemized written quotes, and a 2-year parts and workmanship guarantee.</p>
          <a href="${BRAND.phoneHref}" class="btn btn-red">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <h2>All Core Services</h2>
          <div class="service-line-list">
            ${SERVICES.map(
              (s) => `
              <article class="service-line">
                <div class="service-line-head">
                  <h3><a href="${s.slug}/">${esc(s.title)}</a></h3>
                  <span class="price-tag">${esc(s.turnaround)}</span>
                </div>
                <p>${esc(s.summary)}</p>
                <span class="mono u-s28">${esc(s.priceRange)}</span>
                <div class="service-actions">
                  <a href="${s.slug}/" class="inline-link">Open ${esc(s.shortTitle)} Page</a>
                  <a href="#book" class="inline-link red" data-prefill-issue="${esc(s.shortTitle)}">Book Now</a>
                </div>
              </article>`
            ).join("")}
          </div>
        </div>
      </section>
      ${bookingSection("../")}
      `,
    })
  );

  /* 3. Individual Service Pages (6 dedicated local SEO pages with Service + FAQ schema) */
  for (const s of SERVICES) {
    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "Service",
      serviceType: s.shortTitle,
      name: s.title,
      description: s.summary,
      areaServed: AREAS.map((a) => `${a.city}, CO`),
      provider: { "@type": "LocalBusiness", name: BRAND.name, telephone: "+1-303-555-0194" },
    };
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: s.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };
    writePage(
      `services/${s.slug}/index.html`,
      layout({
        depth: 2,
        title: `${s.title} | ${BRAND.name}`,
        description: `${s.summary} ${s.priceRange}. Call ${BRAND.phoneDisplay} for 24/7 dispatch in Denver Metro.`,
        canonicalPath: `/services/${s.slug}/`,
        navKey: "services",
        schemas: [serviceSchema, faqSchema],
        bodyHtml: `
        <section class="page-banner">
          <div class="container">
            <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a><span>/</span><a href="../index.html">Services</a><span>/</span><span>${esc(s.shortTitle)}</span></nav>
            <h1>${esc(s.title)}</h1>
            <p>${esc(s.summary)}</p>
            <p class="mono u-s33">${esc(s.priceRange)} · ${esc(s.turnaround)}</p>
            <div class="hero-cta-group">
              <a href="${BRAND.phoneHref}" class="btn btn-red">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
              <a href="#book" class="btn btn-ghost-light">${ICONS.calendar} Book ${esc(s.shortTitle)}</a>
            </div>
          </div>
        </section>

        <section class="section section-white">
          <div class="container story-grid">
            <div>
              <h2>What It Is &amp; How We Approach It</h2>
              <p class="section-lead">${esc(s.whatItIs)}</p>
              <h3>Signs You Need ${esc(s.shortTitle)}</h3>
              <ul class="promise-list">
                ${s.signs.map((item) => `<li>${ICONS.check}<span>${esc(item)}</span></li>`).join("")}
              </ul>
            </div>
            <div class="story-photo">
              <img src="../../assets/${s.heroImg}" alt="${esc(s.heroAlt)}" width="960" height="720" />
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <h2>Our Step-by-Step Process</h2>
            <ol class="u-s22">
              ${s.process.map((step) => `<li>${esc(step)}</li>`).join("")}
            </ol>

            <h2 class="u-s41">Common Questions About ${esc(s.shortTitle)}</h2>
            <div class="faq-list">
              ${s.faq
                .map(
                  (f) => `<details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
                )
                .join("")}
            </div>
          </div>
        </section>
        ${bookingSection("../../", s.shortTitle)}
        `,
      })
    );
  }

  /* 4. Non-Thin Local Service Area Pages (4 cities with real housing/climate notes) */
  for (const a of AREAS) {
    writePage(
      `areas/${a.slug}/index.html`,
      layout({
        depth: 2,
        title: `HVAC & Plumbing in ${a.city}, CO | ${BRAND.name}`,
        description: `24/7 emergency heating, AC repair, water heaters, and plumbing in ${a.city}, CO (${a.neighborhoods}). Licensed techs, written upfront quotes.`,
        canonicalPath: `/areas/${a.slug}/`,
        navKey: "areas",
        bodyHtml: `
        <section class="page-banner">
          <div class="container">
            <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a><span>/</span><span>${esc(a.city)}, CO</span></nav>
            <h1>24/7 HVAC &amp; Plumbing in ${esc(a.city)}, Colorado</h1>
            <p>Serving ${esc(a.neighborhoods)} with average emergency dispatch in ${esc(a.avgArrival)} and zero travel surcharge.</p>
            <div class="hero-cta-group">
              <a href="${BRAND.phoneHref}" class="btn btn-red">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
              <a href="#book" class="btn btn-ghost-light">${ICONS.calendar} Book in ${esc(a.city)}</a>
            </div>
          </div>
        </section>
        <section class="section section-white">
          <div class="container">
            <h2>Common Home Systems &amp; Challenges in ${esc(a.city)}</h2>
            <p class="section-lead">${esc(a.localChallenges)}</p>
            <p><strong>ZIP Codes Covered:</strong> <span class="mono">${esc(a.zips)}</span></p>
            <div class="trust-item u-s37">
              <span class="u-s09">${ICONS.shield}</span>
              <div><strong>Recent ${esc(a.city)} Job Log</strong><span>${esc(a.recentJob)}</span></div>
            </div>
            <h2 class="u-s40">Available Services in ${esc(a.city)}</h2>
            <div class="problem-list">
              ${SERVICES.map(
                (s) => `
                <a class="problem-row" href="../../services/${s.slug}/">
                  <div><h3>${esc(s.shortTitle)} in ${esc(a.city)}</h3><p>${esc(s.summary)}</p></div>
                  <span class="price-tag">${esc(s.priceRange)}</span>
                </a>`
              ).join("")}
            </div>
          </div>
        </section>
        ${bookingSection("../../")}
        `,
      })
    );
  }

  /* 5. Emergency 24/7 Page */
  writePage(
    "emergency/index.html",
    layout({
      depth: 1,
      title: `24/7 Emergency HVAC & Plumbing in Denver | ${BRAND.name}`,
      description: `Burst pipe, sewer backup, or no heat in Denver? Call ${BRAND.phoneDisplay} 24/7 for an immediate licensed technician.`,
      canonicalPath: "/emergency/",
      navKey: "emergency",
      bodyHtml: `
      <section class="page-banner u-s01">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>24/7 Emergency</span></nav>
          <h1>Burst Pipe or No Heat? Call Our On-Call Denver Tech Now.</h1>
          <p>Live local dispatcher 24 hours a day, 365 days a year. Stocked trucks already stationed across Denver, Aurora, Lakewood, and Littleton.</p>
          <a href="${BRAND.phoneHref}" class="btn btn-red u-s02">${ICONS.phone} Tap to Call ${BRAND.phoneDisplay}</a>
        </div>
      </section>
      <section class="section section-white">
        <div class="container story-grid">
          <div>
            <h2>What to Do While Our Truck Is On the Way</h2>
            <ul class="promise-list">
              <li>${ICONS.check}<span><strong>Burst pipe or flooding:</strong> Close the main water shutoff valve near your front foundation wall or basement entry, then open a basement cold tap to drain line pressure.</span></li>
              <li>${ICONS.check}<span><strong>Smell rotten eggs (natural gas):</strong> Leave the house immediately without flipping light switches, call Xcel Energy gas emergency from outside, then call us once cleared.</span></li>
              <li>${ICONS.check}<span><strong>Furnace locked out in freezing weather:</strong> Check your breaker panel and furnace wall switch once; open sink cabinet doors on exterior walls to keep pipes warm.</span></li>
            </ul>
          </div>
          <div class="story-photo">
            <img src="../assets/van-night.webp" alt="Ridgeline white emergency service van responding to a snowy Denver winter night call" width="1280" height="720" />
          </div>
        </div>
      </section>
      ${bookingSection("../", "Burst Pipe / Active Water Leak (Emergency)")}
      `,
    })
  );

  /* 6. Financing & Promotions Page */
  writePage(
    "financing/index.html",
    layout({
      depth: 1,
      title: `HVAC & Plumbing Financing & Coupons in Denver | ${BRAND.name}`,
      description: "0% APR promotional financing, monthly payment estimator, $79 tune-up coupon, and $150 off water heater replacement in Denver.",
      canonicalPath: "/financing/",
      navKey: "plans",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Financing &amp; Coupons</span></nav>
          <h1>Flexible Financing &amp; Current Denver Specials</h1>
          <p>Do not let an unexpected furnace failure or leaking tank drain your emergency fund. Estimate a monthly payment or claim a seasonal coupon below.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container offer-layout">
          <div class="booking-form">
            <h2 class="u-s44">Monthly Payment Estimator</h2>
            <p class="u-s50">Illustrative 0% promotional or equal-payment estimate (subject to lender approval).</p>
            <div class="field">
              <label for="fin-amount">Estimated Project Cost: <span id="fin-amount-val" class="mono">$6,500</span></label>
              <input id="fin-amount" type="range" min="1500" max="16000" step="250" value="6500" />
            </div>
            <div class="field">
              <label for="fin-term">Term Length</label>
              <select id="fin-term">
                <option value="12">12 Months (Same-As-Cash Promo)</option>
                <option value="36">36 Months</option>
                <option value="60" selected>60 Months</option>
                <option value="120">120 Months (Full HVAC + Repipe)</option>
              </select>
            </div>
            <div class="u-s63">
              <span class="u-s13">Estimated Monthly Payment</span>
              <strong id="fin-monthly" class="mono u-s30">$108/mo</strong>
            </div>
          </div>

          <div class="u-s23">
            <div class="coupon-box">
              <span class="coupon-price">$79</span>
              <strong>Seasonal AC or Furnace Tune-Up</strong>
              <p class="u-s50">28-point safety inspection + coil rinse + free home water-pressure check.</p>
              <a href="#book" class="btn btn-red" data-prefill-issue="$79 Seasonal Tune-Up Coupon">Claim $79 Coupon</a>
            </div>
            <div class="coupon-box u-s05">
              <span class="coupon-price u-s09">$150 OFF</span>
              <strong>Any Tank or Tankless Water Heater Replacement</strong>
              <p class="u-s50">Includes drain pan, expansion tank, new shutoff valves, and haul away.</p>
              <a href="#book" class="btn btn-blue" data-prefill-issue="Water Heater Replacement Quote">Claim $150 Off</a>
            </div>
          </div>
        </div>
      </section>
      ${bookingSection("../", "$79 Seasonal Tune-Up Coupon")}
      `,
    })
  );

  /* 7. Maintenance Plans (Residential + Commercial) */
  writePage(
    "plans/index.html",
    layout({
      depth: 1,
      title: `HVAC & Plumbing Maintenance Plans in Denver | ${BRAND.name}`,
      description: "Prevent breakdowns with our $19/month Residential Comfort & Pipe Plan or quarterly Commercial RTU and Plumbing maintenance agreements.",
      canonicalPath: "/plans/",
      navKey: "plans",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Maintenance Plans</span></nav>
          <h1>Annual Comfort &amp; Pipe Protection Plans</h1>
          <p>Simple preventive care for Denver homes and commercial properties. Cancel anytime with zero hidden traps.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container">
          <div class="triage-tabs u-s56">
            <button type="button" class="triage-tab tab-hvac u-s03" data-segment-btn="residential" aria-pressed="true">Residential Plan</button>
            <button type="button" class="triage-tab tab-plumbing" data-segment-btn="commercial" aria-pressed="false">Commercial Accounts</button>
          </div>

          <div data-segment-panel="residential">
            <h2>Residential Comfort &amp; Pipe Membership ($19/mo or $199/yr)</h2>
            <ul class="promise-list u-s57">
              <li>${ICONS.check}<span>Spring AC prep: condenser wash, capacitor test, refrigerant subcooling check, condensate line flush.</span></li>
              <li>${ICONS.check}<span>Fall furnace safety check: heat exchanger camera check, igniter ohms test, carbon monoxide test.</span></li>
              <li>${ICONS.check}<span>Winter pipe &amp; water heater visit: tank flush, anode rod inspection, main shutoff and PRV test.</span></li>
              <li>${ICONS.check}<span>$0 diagnostic fees on breakdown calls, 15% repair discount, and front-of-line scheduling.</span></li>
            </ul>
            <a href="#book" class="btn btn-red" data-prefill-issue="Annual Comfort & Pipe Plan ($19/mo)">Join Comfort &amp; Pipe Plan</a>
          </div>

          <div data-segment-panel="commercial" hidden>
            <h2>Commercial HVAC &amp; Plumbing Agreements (Custom Quarterly)</h2>
            <p class="section-lead">Built for Denver restaurants, retail suites, medical offices, and small multi-family buildings.</p>
            <ul class="promise-list u-s57">
              <li>${ICONS.check}<span>Quarterly rooftop unit (RTU) belt, filter, coil, and economizer service before peak seasons.</span></li>
              <li>${ICONS.check}<span>Commercial water heater descaling, grease-line hydro-jetting, and backflow preventer coordination.</span></li>
              <li>${ICONS.check}<span>Dedicated account tech, net-30 invoicing, and 24/7 priority dispatch to protect operating hours.</span></li>
            </ul>
            <a href="${BRAND.phoneHref}" class="btn btn-blue">${ICONS.phone} Request Commercial Walkthrough</a>
          </div>
        </div>
      </section>
      ${bookingSection("../", "Annual Comfort & Pipe Plan ($19/mo)")}
      `,
    })
  );

  /* 8. About Page */
  writePage(
    "about/index.html",
    layout({
      depth: 1,
      title: `About Our Licensed Denver Team | ${BRAND.name}`,
      description: `Independent Denver HVAC and plumbing shop for 18 years. Licensed Master Plumbers, NATE-certified HVAC techs, background checked, zero sales quotas.`,
      canonicalPath: "/about/",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>About</span></nav>
          <h1>Independent Denver Craftsmen Since 2008</h1>
          <p>Built by a Master Plumber and a NATE-certified HVAC lead who got tired of watching national chains turn simple repairs into high-pressure sales pitches.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container story-grid">
          <div class="story-photo">
            <img src="../assets/team.webp" alt="Ridgeline technicians standing beside an unmarked white service van in Colorado" width="960" height="720" />
          </div>
          <div>
            <h2>Credentials You Can Verify</h2>
            <ul class="promise-list">
              <li>${ICONS.check}<span><strong>Colorado Master Plumber:</strong> License #MP-0024189 (active &amp; bonded).</span></li>
              <li>${ICONS.check}<span><strong>Colorado Mechanical Contractor:</strong> License #MC-0041822, EPA Section 608 Universal certified.</span></li>
              <li>${ICONS.check}<span><strong>Insurance &amp; Screening:</strong> $2M general liability, full workers comp, background and drug checked techs.</span></li>
              <li>${ICONS.check}<span><strong>Equipment Training:</strong> Factory-trained on Carrier, Trane, Lennox, Rheem, Navien, and Bradford White.</span></li>
            </ul>
            <a href="../contact/#book" class="btn btn-red">Book a Licensed Tech</a>
          </div>
        </div>
      </section>
      `,
    })
  );

  /* 9. Reviews Page */
  writePage(
    "reviews/index.html",
    layout({
      depth: 1,
      title: `Denver Customer Reviews (4.9 Stars) | ${BRAND.name}`,
      description: "Read verified 5-star HVAC and plumbing reviews from homeowners in Denver, Lakewood, Aurora, and Littleton.",
      canonicalPath: "/reviews/",
      navKey: "reviews",
      schemas: REVIEWS.slice(0, 3).map((r) => ({
        "@context": "https://schema.org",
        "@type": "Review",
        author: { "@type": "Person", name: r.name },
        reviewRating: { "@type": "Rating", ratingValue: String(r.rating), bestRating: "5" },
        reviewBody: r.quote,
        itemReviewed: { "@type": "LocalBusiness", name: BRAND.name },
      })),
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Reviews</span></nav>
          <h1>4.9 Stars Across 642 Denver Metro Jobs</h1>
          <p>Every completed job receives an automatic text survey so real homeowners keep our standards honest.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="review-summary">
            <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Google 4.9 (418)</span>
            <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Yelp 4.8 (126)</span>
            <span class="rating-chip"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>Facebook 4.9 (98)</span>
          </div>
          <div class="review-feed">
            ${REVIEWS.map(
              (r) => `
              <article class="review-item">
                <blockquote>"${esc(r.quote)}"</blockquote>
                <div class="review-meta"><strong>${esc(r.name)}</strong> · ${esc(r.location)} · ${esc(r.platform)} (${esc(r.trade)})</div>
              </article>`
            ).join("")}
          </div>
        </div>
      </section>
      ${bookingSection("../")}
      `,
    })
  );

  /* 10. Before & After Gallery Page */
  writePage(
    "gallery/index.html",
    layout({
      depth: 1,
      title: `Before & After HVAC & Plumbing Gallery | ${BRAND.name}`,
      description: "Drag our interactive before-and-after sliders to inspect real Denver water heater replacements, furnace retrofits, and clean piping.",
      canonicalPath: "/gallery/",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Gallery</span></nav>
          <h1>Before &amp; After Workmanship Gallery</h1>
          <p>Clean solder joints, sealed sheet metal, code-compliant venting, and swept mechanical rooms on every job.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container">
          <div class="ba-stack">
            <figure class="ba-figure">
              <div class="ba-slider" data-ba-slider>
                <img class="ba-img" src="../assets/wh-before.webp" alt="Leaking residential tank water heater leaning beside a wet brick basement wall" width="960" height="720" />
                <div class="ba-after-wrap">
                  <img class="ba-img" src="../assets/wh-after.webp" alt="Newly installed residential gas water heater with dual seismic straps and yellow flex gas connector" width="960" height="720" />
                </div>
                <span class="ba-label after">After</span>
                <span class="ba-label before">Before</span>
                <div class="ba-divider" aria-hidden="true"></div>
                <div class="ba-handle" aria-hidden="true">${ICONS.arrows}</div>
                <input class="ba-range" type="range" min="5" max="95" value="52" aria-label="Compare before and after water heater installation" />
              </div>
              <figcaption class="ba-caption">
                <strong>Residential Gas Water Heater Swap · Before &amp; After</strong>
                <span>Replaced leaning, leaking basement tank with a strapped modern gas water heater, shutoff valve, and clean gas hookup.</span>
              </figcaption>
            </figure>

            <figure class="ba-figure">
              <div class="ba-slider" data-ba-slider>
                <img class="ba-img" src="../assets/furnace-before.webp" alt="Aging green basement heating unit with rusted pipes and wet concrete floor" width="960" height="720" />
                <div class="ba-after-wrap">
                  <img class="ba-img" src="../assets/furnace-after.webp" alt="Modern condensing gas furnace with twin white PVC vents and galvanized metal plenum" width="960" height="720" />
                </div>
                <span class="ba-label after">After</span>
                <span class="ba-label before">Before</span>
                <div class="ba-divider" aria-hidden="true"></div>
                <div class="ba-handle" aria-hidden="true">${ICONS.arrows}</div>
                <input class="ba-range" type="range" min="5" max="95" value="52" aria-label="Compare before and after furnace replacement" />
              </div>
              <figcaption class="ba-caption">
                <strong>High-Efficiency Condensing Furnace Upgrade · Before &amp; After</strong>
                <span>Upgraded an aging basement heater to a sealed-combustion condensing furnace with dual PVC venting and clean condensate routing.</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      `,
    })
  );

  /* 11. Blog & Seasonal Guides */
  writePage(
    "blog/index.html",
    layout({
      depth: 1,
      title: `HVAC & Plumbing Homeowner Guides | ${BRAND.name}`,
      description: "Plain-language Denver homeowner guides: why your AC freezes up, real water heater replacement costs, and signs a sewer line is failing.",
      canonicalPath: "/blog/",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Guides &amp; Blog</span></nav>
          <h1>Plain-Language HVAC &amp; Plumbing Guides</h1>
          <p>Honest answers to the questions Denver homeowners search at midnight, plus seasonal prep checklists.</p>
        </div>
      </section>
      <section class="section">
        <div class="container u-s24">
          ${BLOG_POSTS.map(
            (post) => `
            <article class="u-s04" id="${post.id}">
              <span class="price-tag">${esc(post.season)} · ${esc(post.readTime)}</span>
              <h2 class="u-s42">${esc(post.title)}</h2>
              <p class="u-s31">${esc(post.summary)}</p>
              ${post.body.map((para) => `<p class="u-s10">${esc(para)}</p>`).join("")}
              <a href="../contact/#book" class="inline-link red">Need a Tech to Inspect This? Book Online</a>
            </article>`
          ).join("")}
        </div>
      </section>
      `,
    })
  );

  /* 12. FAQ Page */
  writePage(
    "faq/index.html",
    layout({
      depth: 1,
      title: `Frequently Asked Questions | ${BRAND.name}`,
      description: "Answers on upfront pricing, diagnostic fees, licenses, warranties, residential vs commercial work, and 24/7 dispatch boundaries.",
      canonicalPath: "/faq/",
      schemas: [
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: GENERAL_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>FAQ</span></nav>
          <h1>Straight Answers Before You Call</h1>
          <p>Everything you want to know about pricing, licenses, warranties, and emergency dispatch.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="faq-list">
            ${GENERAL_FAQS.map(
              (f, i) =>
                `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
            ).join("")}
          </div>
        </div>
      </section>
      ${bookingSection("../")}
      `,
    })
  );

  /* 13. Contact / Book Online Page */
  writePage(
    "contact/index.html",
    layout({
      depth: 1,
      title: `Contact & Book Online | ${BRAND.name}`,
      description: `Call ${BRAND.phoneDisplay} 24/7 or book online in 30 seconds for licensed HVAC and plumbing service across Denver Metro.`,
      canonicalPath: "/contact/",
      navKey: "contact",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><span>Contact &amp; Book</span></nav>
          <h1>Call Now or Book Your Arrival Window</h1>
          <p>${BRAND.address} · Open 24/7 for emergency HVAC &amp; plumbing.</p>
          <a href="${BRAND.phoneHref}" class="btn btn-red">${ICONS.phone} Call ${BRAND.phoneDisplay}</a>
        </div>
      </section>
      ${bookingSection("../")}
      `,
    })
  );

  /* 14. Privacy & Terms / License Disclosures */
  writePage(
    "privacy/index.html",
    layout({
      depth: 1,
      title: `Privacy Policy & Cookie Notice | ${BRAND.name}`,
      description: "How Ridgeline handles booking details, SMS reminders, call tracking, and cookies.",
      canonicalPath: "/privacy/",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <h1>Privacy Policy &amp; Cookie Notice</h1>
          <p>Plain-language disclosure for booking requests, SMS dispatch updates, and analytics.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container u-s58">
          <h2>Information We Collect</h2>
          <p>When you submit a booking request on a live production deployment, your name, phone number, service address, and issue description are used solely to schedule your technician, send arrival SMS updates, and deliver itemized receipts and warranties. We never sell homeowner contact lists to third-party lead aggregators.</p>
          <h2>Analytics &amp; Call Tracking</h2>
          <p>This site includes standard data-layer event hooks compatible with Google Analytics (GA4), CallRail dynamic number insertion, and Meta Pixel conversion tracking. No live external tracking scripts fire in this static portfolio demonstration build.</p>
          <h2>Cookies &amp; Opt-Out</h2>
          <p>We store one local preference flag when you dismiss the cookie notice. You may reply STOP to any SMS appointment reminder at any time.</p>
        </div>
      </section>
      `,
    })
  );

  writePage(
    "terms/index.html",
    layout({
      depth: 1,
      title: `Terms, Warranties & License Disclosures | ${BRAND.name}`,
      description: "Colorado contractor license disclosures, service-area boundaries, written-estimate policy, and demonstration disclaimer.",
      canonicalPath: "/terms/",
      bodyHtml: `
      <section class="page-banner">
        <div class="container">
          <h1>Terms &amp; Colorado License Disclosures</h1>
          <p>Clear service boundaries, licensing notices, and portfolio demonstration terms.</p>
        </div>
      </section>
      <section class="section section-white">
        <div class="container u-s58">
          <h2>License &amp; Insurance Disclosures</h2>
          <p>Demonstration credentials displayed: ${BRAND.licenses}. All live Colorado plumbing and mechanical work is performed under active state licensing, city permits where required, and general liability insurance.</p>
          <h2>Service-Area Boundaries</h2>
          <p>Standard dispatch with $0 travel fee covers a 22-mile radius around central Denver (Denver, Aurora, Lakewood, Littleton, Arvada, Englewood, Wheat Ridge, and Westminster). Requests outside this boundary require advance confirmation.</p>
          <h2>Portfolio Demonstration Notice</h2>
          <p>Ridgeline Heating, Cooling &amp; Plumbing is a fictional demonstration brand built to showcase mobile-first trades web architecture. Phone numbers, street addresses, reviews, and sample license IDs are illustrative.</p>
        </div>
      </section>
      `,
    })
  );

  /* 15. XML Sitemap & robots.txt */
  const urls = [
    "/",
    "/services/",
    ...SERVICES.map((s) => `/services/${s.slug}/`),
    ...AREAS.map((a) => `/areas/${a.slug}/`),
    "/emergency/",
    "/financing/",
    "/plans/",
    "/about/",
    "/reviews/",
    "/gallery/",
    "/blog/",
    "/faq/",
    "/contact/",
    "/privacy/",
    "/terms/",
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${BRAND.domainPlaceholder}${u}</loc><changefreq>monthly</changefreq></url>`)
  .join("\n")}
</urlset>
`;
  writePage("sitemap.xml", sitemap);
  writePage("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BRAND.domainPlaceholder}/sitemap.xml\n`);

  console.log(`Built ${urls.length} pages into ${SITE} (active home hero: Variant ${winnerVariant}) + 3 tournament variants in ${VARIANTS_DIR}`);
}

const winnerArg = process.argv.find((a) => a.startsWith("--winner="))?.split("=")[1] || "C";
buildAll(winnerArg.toUpperCase());
