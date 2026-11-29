async (page) => {
  const outDir = "c:/Users/user/Desktop/portfolio/ridgeline/review/pw";
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  /* Track any live Content-Security-Policy violations before navigation */
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (e) => {
      window.__cspViolations.push(`${e.violatedDirective}:${e.blockedURI || "inline"}`);
    });
  });

  /* 1. Mobile 375x812 full interactive + flick-scroll + reduced-motion audit */
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("http://127.0.0.1:4173/site/", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  const navPerf = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const imgs = performance.getEntriesByType("resource").filter((r) => r.initiatorType === "img");
    const brand = document.querySelector(".brand-link")?.getBoundingClientRect();
    const call = document.querySelector(".header-call-btn")?.getBoundingClientRect();
    const header = document.querySelector(".site-header")?.getBoundingClientRect();
    return {
      domContentLoadedMs: Math.round(nav?.domContentLoadedEventEnd ?? 0),
      loadEventEndMs: Math.round(nav?.loadEventEnd ?? 0),
      imgCount: imgs.length,
      totalTransferKB: Math.round(
        performance.getEntriesByType("resource").reduce((s, r) => s + (r.transferSize || 0), 0) / 1024
      ),
      mobileOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      headerHeightPx: Math.round(header?.height ?? 0),
      headerGapPx: brand && call ? Math.round(call.left - brand.right) : null,
      headerCallHeightPx: Math.round(call?.height ?? 0),
    };
  });
  await page.screenshot({ path: `${outDir}/site-mobile-top.png` });

  /* Flick test on 360px wheel steps + hero end screenshot */
  const flick360 = [];
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let i = 0; i < 6; i++) {
    await page.evaluate((step) => window.scrollBy(0, step), 360);
    await page.waitForTimeout(320);
    const snap = await page.evaluate(() => ({
      y: Math.round(window.scrollY),
      b: [1, 2, 3].map((n) => Number(getComputedStyle(document.querySelector(`[data-band="${n}"]`)).opacity).toFixed(2)),
    }));
    flick360.push(snap);
  }
  await page.evaluate(() => {
    const hero = document.querySelector("[data-scrub-hero]");
    const headerH = document.querySelector(".site-header")?.offsetHeight || 86;
    const travel = hero.offsetHeight - (window.innerHeight - headerH);
    window.scrollTo(0, Math.round(travel * 0.9));
  });
  await page.waitForTimeout(700);
  const heroEnd = await page.evaluate(() => ({
    f3Op: Number(getComputedStyle(document.querySelector('[data-frame="3"]')).opacity).toFixed(2),
    b3Op: Number(getComputedStyle(document.querySelector('[data-band="3"]')).opacity).toFixed(2),
    cueText: document.querySelector(".scroll-cue")?.textContent?.trim(),
  }));
  await page.screenshot({ path: `${outDir}/site-mobile-end.png` });

  /* Test Plumbing triage tab + site-wide 3D spatial depth verification */
  await page.locator('[data-triage-tab="plumbing"]').scrollIntoViewIfNeeded();
  await page.locator('[data-triage-tab="plumbing"]').click();
  const plumbingVisible = await page.locator('[data-triage-panel="plumbing"]').isVisible();
  const site3d = await page.evaluate(() => ({
    equipmentWidgetRemoved: !document.querySelector("[data-studio-3d]"),
    hero3dParticlesActive: document.querySelector(".hero-3d-canvas")?.dataset.particlesActive === "1",
    heroFrameHas3dPerspective: /perspective\(/.test(document.querySelector('[data-frame="1"]')?.style.transform || ""),
    tiltCardCount: document.querySelectorAll(".tilt-3d").length,
  }));
  await page.screenshot({ path: `${outDir}/site-mobile-cards-3d.png` });

  /* Test Before/After moveable slider */
  const firstSlider = page.locator('[data-ba-slider]').first();
  await firstSlider.scrollIntoViewIfNeeded();
  await firstSlider.locator(".ba-range").fill("76");
  await firstSlider.locator(".ba-range").dispatchEvent("input");
  await page.waitForTimeout(200);
  const sliderPos = await firstSlider.evaluate((el) => el.style.getPropertyValue("--pos"));
  await page.screenshot({ path: `${outDir}/site-mobile-ba.png` });

  /* Test booking form validation + valid submission + CRM JSON preview */
  const form = page.locator("[data-booking-form]");
  await form.scrollIntoViewIfNeeded();
  await form.locator('button[type="submit"]').click();
  const invalidCount = await form.locator('[aria-invalid="true"]').count();

  await form.locator('[name="name"]').fill("=CMD|<img src=x onerror=window.__xss=1> Jordan");
  await form.locator('[name="phone"]').fill("3035550188");
  await form.locator('[name="address"]').fill("80209 Wash Park");
  await form.locator('button[type="submit"]').click();
  await page.waitForFunction(
    () => (document.querySelector("#crm-preview-json")?.textContent || "").includes("SAVED_SUPABASE_HTTP_201"),
    null,
    { timeout: 10000 }
  );
  const formConfirmed = await form.locator(".form-status").textContent();
  const crmText = await page.locator("#crm-preview-json").textContent();
  const securityRuntime = await page.evaluate(async () => {
    /* Verify RLS actively blocks anon SELECT on customer PII booking_requests */
    let anonPiiBlocked = false;
    try {
      const r = await fetch("https://agiyhuaigqrcmccbdgzw.supabase.co/rest/v1/booking_requests?select=*", {
        headers: { apikey: "sb_publishable_OvX9QyeGbZcYuLcWqRAa7g_Ijeu0Smc" },
      });
      const body = await r.json();
      anonPiiBlocked = !r.ok || (Array.isArray(body) && body.length === 0);
    } catch {
      anonPiiBlocked = true;
    }
    return {
      cspViolations: window.__cspViolations || [],
      xssTriggered: Boolean(window.__xss),
      formulaPrefixStripped: !(document.querySelector("#crm-preview-json")?.textContent || "").includes('"name": "='),
      phoneMaskedInPreview: (document.querySelector("#crm-preview-json")?.textContent || "").includes("(***) ***-0188"),
      rawPhoneAbsentFromPreview: !(document.querySelector("#crm-preview-json")?.textContent || "").includes("3035550188"),
      piiAbsentFromDataLayer: !JSON.stringify(window.dataLayer || []).includes("3035550188"),
      supabaseBookingSaved201: (document.querySelector("#crm-preview-json")?.textContent || "").includes("SAVED_SUPABASE_HTTP_201"),
      supabaseReviewsSynced: document.querySelector(".review-feed")?.dataset.supabaseSynced === "1",
      anonPiiReadBlockedByRls: anonPiiBlocked,
    };
  });
  const formRightOverflowPx = await form.evaluate((el) => Math.max(0, Math.round(el.getBoundingClientRect().right - window.innerWidth)));
  await page.screenshot({ path: `${outDir}/site-mobile-booking.png` });

  /* Test live Text-Us drawer -> Supabase sms_requests + Escape close */
  await page.locator('.mobile-sticky-bar [data-open-sms]').click();
  const smsOpen = await page.locator("#sms-drawer").isVisible();
  await page.locator('#sms-form [name="sms_phone"]').fill("3035550199");
  await page.locator('#sms-form [name="sms_msg"]').fill("Water heater pilot out in Wash Park");
  await page.locator('#sms-form button[type="submit"]').click();
  await page.waitForFunction(
    () => (document.querySelector("#sms-status")?.textContent || "").includes("Text request saved to dispatch"),
    null,
    { timeout: 10000 }
  );
  const smsSavedText = await page.locator("#sms-status").textContent();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const smsClosedByEsc = !(await page.locator("#sms-drawer").isVisible());
  const dataLayerEvents = await page.evaluate(() => (window.dataLayer || []).map((e) => e.event));

  /* Test live prefers-reduced-motion flip mid-session */
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(250);
  const rmState = await page.evaluate(() => ({
    f3Op: Number(getComputedStyle(document.querySelector('[data-frame="3"]')).opacity),
    b3Op: Number(getComputedStyle(document.querySelector('[data-band="3"]')).opacity),
  }));
  await page.emulateMedia({ reducedMotion: "no-preference" });

  /* Test key subpages on mobile (SEO + overflow + schema) */
  const subpages = [];
  for (const path of ["/site/services/ac-repair/", "/site/areas/denver/", "/site/emergency/", "/site/financing/", "/site/gallery/", "/site/blog/"]) {
    await page.goto(`http://127.0.0.1:4173${path}`, { waitUntil: "networkidle" });
    const info = await page.evaluate(() => ({
      title: document.title,
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      schemaCount: document.querySelectorAll('script[type="application/ld+json"]').length,
    }));
    subpages.push({ path, ...info });
  }

  /* 2. Desktop 1440x900 check + screenshots */
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:4173/site/", { waitUntil: "networkidle" });
  await page.waitForTimeout(650);
  const desktopOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
  await page.screenshot({ path: `${outDir}/site-desktop-top.png` });
  await page.locator('[data-ba-slider]').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${outDir}/site-desktop-ba.png` });

  return JSON.stringify(
    {
      errors,
      navPerf,
      heroEnd,
      flick360,
      plumbingVisible,
      site3d,
      sliderPos,
      invalidCount,
      formConfirmed: formConfirmed?.slice(0, 120),
      securityRuntime,
      formRightOverflowPx,
      crmHasLeadId: crmText?.includes("RL-"),
      smsOpen,
      smsSavedText,
      smsClosedByEsc,
      dataLayerEvents,
      rmState,
      subpages,
      desktopOverflow,
    },
    null,
    2
  );
}
