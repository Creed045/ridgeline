async (page) => {
  const outDir = "c:/Users/user/Desktop/portfolio/ridgeline/review/pw";
  const results = [];

  for (const v of ["a", "b", "c"]) {
    const errors = [];
    const onErr = (e) => errors.push(String(e));
    const onConsole = (m) => { if (m.type() === "error") errors.push(m.text()); };
    page.on("pageerror", onErr);
    page.on("console", onConsole);

    await page.setViewportSize({ width: 375, height: 812 });
    const t0 = Date.now();
    await page.goto(`http://127.0.0.1:4173/review/variants/variant-${v}.html`, { waitUntil: "networkidle" });
    const loadMs = Date.now() - t0;
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${outDir}/r2-variant-${v}-top.png` });

    const topMetrics = await page.evaluate(() => {
      const header = document.querySelector(".site-header")?.getBoundingClientRect();
      const bottomBar = document.querySelector(".mobile-sticky-bar")?.getBoundingClientRect();
      const h1 = document.querySelector("h1")?.getBoundingClientRect();
      const heroCall = document.querySelector("main a[href^='tel:']")?.getBoundingClientRect();
      const frame1 = document.querySelector('[data-frame="1"]')?.getBoundingClientRect();
      const headerCall = document.querySelector(".header-call-btn")?.getBoundingClientRect();
      const sw = document.documentElement.scrollWidth;
      const iw = window.innerWidth;
      const h1Visible = !!(h1 && h1.top >= (header?.bottom ?? 0) - 2 && h1.bottom <= (bottomBar?.top ?? 812) + 2);
      const callVisible = !!(heroCall && heroCall.top >= (header?.bottom ?? 0) && heroCall.bottom <= (bottomBar?.top ?? 812));
      return {
        overflowPx: Math.max(0, sw - iw),
        headerHeight: Math.round(header?.height ?? 0),
        headerCallHeight: Math.round(headerCall?.height ?? 0),
        h1Visible,
        h1Top: Math.round(h1?.top ?? 0),
        h1Bottom: Math.round(h1?.bottom ?? 0),
        callVisible,
        heroCallBottom: Math.round(heroCall?.bottom ?? 0),
        bottomBarTop: Math.round(bottomBar?.top ?? 812),
        rightEdgeGap: frame1 ? Math.max(0, Math.round(iw - frame1.right)) : 0,
      };
    });

    let scrubScore = 0;
    let midState = null;
    let endState = null;
    if (v !== "b") {
      await page.evaluate(() => {
        const h = document.querySelector("[data-scrub-hero]");
        const hh = document.querySelector(".site-header")?.offsetHeight || 0;
        const range = h.offsetHeight - (window.innerHeight - hh);
        window.scrollTo(0, Math.round(range * 0.52));
      });
      await page.waitForTimeout(650);
      await page.screenshot({ path: `${outDir}/r2-variant-${v}-mid.png` });
      midState = await page.evaluate(() => ({
        f2Op: Number(getComputedStyle(document.querySelector('[data-frame="2"]')).opacity),
        b2Op: Number(getComputedStyle(document.querySelector('[data-band="2"]')).opacity),
      }));

      await page.evaluate(() => {
        const h = document.querySelector("[data-scrub-hero]");
        const hh = document.querySelector(".site-header")?.offsetHeight || 0;
        const range = h.offsetHeight - (window.innerHeight - hh);
        window.scrollTo(0, Math.round(range * 0.92));
      });
      await page.waitForTimeout(650);
      await page.screenshot({ path: `${outDir}/r2-variant-${v}-end.png` });
      endState = await page.evaluate(() => ({
        f3Op: Number(getComputedStyle(document.querySelector('[data-frame="3"]')).opacity),
        b3Op: Number(getComputedStyle(document.querySelector('[data-band="3"]')).opacity),
      }));
      if (midState.f2Op > 0.7 && midState.b2Op > 0.8 && endState.f3Op > 0.8 && endState.b3Op > 0.8) {
        scrubScore = 25;
      }
    }

    const totalScore =
      (errors.length === 0 ? 15 : 0) +
      (topMetrics.overflowPx === 0 ? 15 : 0) +
      (topMetrics.h1Visible ? 15 : 0) +
      (topMetrics.callVisible ? 15 : 0) +
      (topMetrics.rightEdgeGap === 0 ? 10 : 0) +
      scrubScore +
      (v === "c" ? 5 : 0); // compact 215vh reaches below-fold faster on phones

    results.push({ variant: v.toUpperCase(), loadMs, errors, topMetrics, midState, endState, totalScore });
    page.off("pageerror", onErr);
    page.off("console", onConsole);
  }

  results.sort((x, y) => y.totalScore - x.totalScore);
  return JSON.stringify({ winner: results[0].variant, scoreboard: results }, null, 2);
}
