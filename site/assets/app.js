(() => {
  "use strict";

  const PAGE_LOADED_AT = Date.now();
  const SUPABASE_URL = "https://agiyhuaigqrcmccbdgzw.supabase.co";
  /* Publishable client key only (RLS blocks all anon SELECT/UPDATE/DELETE on customer PII tables) */
  const SUPABASE_KEY = "sb_publishable_OvX9QyeGbZcYuLcWqRAa7g_Ijeu0Smc";

  const supabasePost = async (table, row, keepalive = false) => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
      keepalive,
    });
    if (!res.ok) throw new Error(`Supabase HTTP ${res.status}`);
    return res.status;
  };

  /* Defense-in-depth clickjacking guard (paired with HTTP X-Frame-Options: DENY & CSP frame-ancestors 'none') */
  if (window.top !== window.self) {
    try {
      if (window.top.location.origin !== window.location.origin) {
        document.documentElement.hidden = true;
      }
    } catch {
      document.documentElement.hidden = true;
    }
  }

  /* Strict non-PII allowlist for analytics dataLayer & Supabase lead_events */
  const TRACK_ALLOW = new Set(["location", "issue", "window", "phone"]);
  const DB_EVENTS = new Set(["phone_click", "booking_submit", "sms_open", "sms_submit", "coupon_or_service_prefill"]);
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  const track = (event, payload = {}) => {
    const name = String(event).slice(0, 48);
    const safe = Object.create(null);
    safe.event = name;
    safe.timestamp = new Date().toISOString();
    for (const key of Object.keys(payload)) {
      if (TRACK_ALLOW.has(key) && typeof payload[key] === "string") {
        safe[key] = payload[key].slice(0, 120);
      }
    }
    dataLayer.push(Object.assign({}, safe));
    if (DB_EVENTS.has(name)) {
      supabasePost(
        "lead_events",
        {
          event_name: name,
          location: (safe.location || "").slice(0, 80),
          issue: (safe.issue || "").slice(0, 120),
          page_path: (window.location.pathname || "/").slice(0, 120),
        },
        true
      ).catch(() => {});
    }
  };

  /* Input sanitization helpers: strip control chars, cap length, neutralize CSV/Excel formula prefixes */
  const cleanText = (raw, maxLen, stripFormula = true) => {
    let s = String(raw ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);
    if (stripFormula) {
      while (s.length && /^[=+\-@]/.test(s)) s = s.slice(1).trimStart();
    }
    return s;
  };

  const parseUsPhone = (raw) => {
    const digits = String(raw ?? "").replace(/\D/g, "");
    const normalized = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
    if (normalized.length !== 10 || !/^[2-9]/.test(normalized)) return null;
    return normalized;
  };

  const maskPhone = (digits10) => `(***) ***-${digits10.slice(-4)}`;

  const allowSelectValue = (selectEl, fallback = "") => {
    if (!selectEl) return fallback;
    const allowed = Array.from(selectEl.options, (o) => o.value);
    return allowed.includes(selectEl.value) ? selectEl.value : allowed[0] || fallback;
  };

  /* Client-side anti-flood rate limiter (3 submissions per 60s window) */
  const makeLimiter = (maxCount = 3, windowMs = 60000) => {
    const stamps = [];
    return () => {
      const now = Date.now();
      while (stamps.length && now - stamps[0] > windowMs) stamps.shift();
      if (stamps.length >= maxCount) return false;
      stamps.push(now);
      return true;
    };
  };

  /* 1. Pause looping CSS animations whenever the tab is hidden */
  const syncVisibility = () => {
    document.body.classList.toggle("paused", document.hidden);
  };
  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();

  /* 2. Mobile navigation drawer */
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    const closeMenu = () => {
      drawer.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    };
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeMenu();
        menuBtn.focus();
      }
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  /* 3. Click-to-call & tracking hooks (GA4 / CallRail ready) */
  document.querySelectorAll('a[href^="tel:"]').forEach((el) => {
    el.addEventListener("click", () => {
      track("phone_click", {
        phone: el.getAttribute("href"),
        location: el.dataset.track || "general",
      });
    });
  });

  /* 4. 10k-Websites Scroll-Driven 3-Keyframe Hero (dt-normalized lerp, delta-gated DOM, live reduced-motion) */
  const hero = document.querySelector("[data-scrub-hero]");
  if (hero) {
    const f1 = hero.querySelector('[data-frame="1"]');
    const f2 = hero.querySelector('[data-frame="2"]');
    const f3 = hero.querySelector('[data-frame="3"]');
    const progressFill = hero.querySelector(".progress-fill");
    const scrollCue = hero.querySelector(".scroll-cue");
    const thermalLine = document.querySelector(".thermal-line");
    let lastCueText = "";
    const bands = Array.from(hero.querySelectorAll(".band")).map((el, idx) => ({
      el,
      idx,
      a: Number(el.dataset.start ?? 0),
      b: Number(el.dataset.end ?? 1),
      ramp: Number(el.dataset.ramp ?? 0),
      op: -1,
      k: -1,
      active: false,
    }));

    /* Split band headlines into word spans once with deterministic offsets */
    const splitBandWords = () => {
      bands.forEach((band, bIdx) => {
        const heading = band.el.querySelector("[data-split]");
        if (!heading || heading.dataset.splitDone) return;
        const text = heading.textContent.trim();
        heading.dataset.splitDone = "1";
        const sr = document.createElement("span");
        sr.className = "sr-only";
        sr.textContent = text;
        const visual = document.createElement("span");
        visual.setAttribute("aria-hidden", "true");
        const words = text.split(/\s+/);
        words.forEach((word, i) => {
          const span = document.createElement("span");
          span.className = "w";
          span.textContent = word;
          const th = ((i / Math.max(1, words.length)) * 0.45).toFixed(3);
          span.style.setProperty("--th", th);
          if (bIdx === 1) {
            span.style.setProperty("--jx", `${(i % 2 === 0 ? -1 : 1) * 14}px`);
            span.style.setProperty("--jy", "0px");
          } else {
            span.style.setProperty("--jx", "0px");
            span.style.setProperty("--jy", "16px");
          }
          visual.appendChild(span);
        });
        heading.textContent = "";
        heading.append(sr, visual);
      });
    };
    splitBandWords();

    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const smoothstep = (p, e0, e1) => {
      if (e1 <= e0) return p >= e1 ? 1 : 0;
      const t = clamp((p - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const heroProgress = () => {
      const headerH = document.querySelector(".site-header")?.offsetHeight || 0;
      const rect = hero.getBoundingClientRect();
      const stageH = window.innerHeight - headerH;
      const range = Math.max(1, hero.offsetHeight - stageH);
      return clamp((headerH - rect.top) / range, 0, 1);
    };

    let target = 0;
    let shown = 0;
    let rafId = null;
    let lastTick = 0;
    let heroOnScreen = true;
    let loadK = 0;
    let loadStart = 0;
    let scrubOn = false;
    let lastP = -1;

    const renderFrames = (p) => {
      if (Math.abs(p - lastP) < 0.002) return;
      lastP = p;
      const op2 = smoothstep(p, 0.24, 0.56);
      const op3 = smoothstep(p, 0.62, 0.90);
      const scale1 = 1.03 + p * 0.07;
      const scale2 = 1.04 + p * 0.06;
      const scale3 = 1.07 - (1 - op3) * 0.04;
      const shiftY = -p * 14;
      const tiltX = (2.2 - p * 3.4).toFixed(2);
      const depthZ = (p * 28).toFixed(1);
      if (f1) f1.style.transform = `perspective(1100px) rotateX(${tiltX}deg) translate3d(0,${shiftY.toFixed(1)}px,${depthZ}px) scale(${scale1.toFixed(3)})`;
      if (f2) {
        f2.style.opacity = op2.toFixed(3);
        f2.style.transform = `perspective(1100px) rotateX(${(Number(tiltX) * 0.6).toFixed(2)}deg) translate3d(0,${(shiftY * 0.8).toFixed(1)}px,${(Number(depthZ) * 0.8).toFixed(1)}px) scale(${scale2.toFixed(3)})`;
      }
      if (f3) {
        f3.style.opacity = op3.toFixed(3);
        f3.style.transform = `perspective(1100px) rotateX(${(Number(tiltX) * 0.35).toFixed(2)}deg) translate3d(0,${(shiftY * 0.5).toFixed(1)}px,${(Number(depthZ) * 0.5).toFixed(1)}px) scale(${scale3.toFixed(3)})`;
      }
      if (progressFill) {
        progressFill.style.setProperty("--p", Math.max(0.06, p).toFixed(3));
      }
      if (scrollCue) {
        const nextCue = p > 0.72 ? "Warmth restored · scroll for prices" : "Scroll to watch warmth return";
        if (nextCue !== lastCueText) {
          lastCueText = nextCue;
          scrollCue.textContent = nextCue;
        }
      }
      if (thermalLine) {
        thermalLine.style.setProperty("--dash", Math.round(1200 * (1 - p)));
      }
    };

    const renderBands = (p) => {
      bands.forEach((band, idx) => {
        const f = Math.min(0.05, (band.b - band.a) / 3);
        const fadeIn = idx === 0 ? 1 : smoothstep(p, band.a, band.a + f);
        const fadeOut = idx === bands.length - 1 ? 1 : 1 - smoothstep(p, band.b - f, band.b);
        const op = fadeIn * fadeOut;
        const ramp = band.ramp || Math.min(0.08, (band.b - band.a) * 0.35);
        const scrollK = clamp((p - band.a) / ramp, 0, 1);
        const k = idx === 0 ? Math.max(scrollK, loadK) : scrollK;

        if (Math.abs(op - band.op) >= 0.008) {
          band.op = op;
          band.el.style.opacity = op.toFixed(3);
        }
        if (Math.abs(k - band.k) >= 0.008) {
          band.k = k;
          band.el.style.setProperty("--k", k.toFixed(3));
        }
        const isActive = op > 0.25;
        if (isActive !== band.active) {
          band.active = isActive;
          band.el.classList.toggle("is-active", isActive);
        }
      });
    };

    const tick = (now) => {
      const dt = Math.min(100, now - (lastTick || now));
      lastTick = now;

      if (loadK < 1) {
        if (!loadStart) loadStart = now;
        loadK = clamp((now - loadStart) / 520, 0, 1);
        loadK = 1 - Math.pow(1 - loadK, 3);
      }

      const kSmooth = 0.16;
      shown += (target - shown) * (1 - Math.pow(1 - kSmooth, dt / 16.667));
      const settled = Math.abs(target - shown) < 0.0008 && loadK >= 1;
      if (settled) {
        shown = target;
        rafId = null;
        lastTick = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }

      renderFrames(shown);
      renderBands(shown);
    };

    const kick = () => {
      if (!scrubOn || !heroOnScreen) return;
      target = heroProgress();
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        heroOnScreen = entries[0]?.isIntersecting ?? true;
        if (!heroOnScreen && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
          lastTick = 0;
        } else if (heroOnScreen && scrubOn) {
          kick();
        }
      },
      { threshold: 0 }
    );
    io.observe(hero);

    const pinToFinalStates = () => {
      scrubOn = false;
      window.removeEventListener("scroll", kick);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (f1) f1.style.opacity = "0";
      if (f2) f2.style.opacity = "0";
      if (f3) {
        f3.style.opacity = "1";
        f3.style.transform = "none";
      }
      bands.forEach((b, i) => {
        const isLast = i === bands.length - 1;
        b.op = isLast ? 1 : 0;
        b.k = 1;
        b.el.style.opacity = isLast ? "1" : "0";
        b.el.style.setProperty("--k", "1");
        b.el.classList.toggle("is-active", isLast);
      });
      if (thermalLine) thermalLine.style.setProperty("--dash", "0");
    };

    const enableScrub = () => {
      if (scrubOn) return;
      scrubOn = true;
      lastP = -1;
      if (f1) f1.style.opacity = "1";
      bands.forEach((b) => {
        b.op = -1;
        b.k = -1;
      });
      window.addEventListener("scroll", kick, { passive: true });
      target = heroProgress();
      shown = target;
      loadK = 0.01;
      loadStart = 0;
      renderFrames(shown);
      renderBands(shown);
      kick();
    };

    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (rmQuery.matches) pinToFinalStates();
      else enableScrub();
    };
    rmQuery.addEventListener("change", syncMotion);
    syncMotion();
  }

  /* 5. Split Hero Variant B image switcher (used in Playwright tournament) */
  document.querySelectorAll("[data-hero-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.heroToggle;
      document.querySelectorAll("[data-hero-toggle]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      document.querySelectorAll("[data-hero-photo]").forEach((img) => {
        img.style.opacity = img.dataset.heroPhoto === mode ? "1" : "0";
      });
    });
  });

  /* 6. Scroll reveal observer with stagger retirement */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          setTimeout(() => entry.target.classList.add("settled"), 620);
          revIo.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => revIo.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in", "settled"));
  }

  /* 7. Draggable Before / After Sliders */
  document.querySelectorAll("[data-ba-slider]").forEach((slider) => {
    const range = slider.querySelector(".ba-range");
    if (!range) return;
    const setPos = (val) => {
      const pct = Math.min(95, Math.max(5, Number(val)));
      slider.style.setProperty("--pos", `${pct}%`);
      range.value = String(pct);
    };
    range.addEventListener("input", () => setPos(range.value));
    setPos(range.value || 52);
  });

  /* 8. Urgent Problem Triage Tabs (HVAC vs Plumbing) */
  const tabBtns = document.querySelectorAll("[data-triage-tab]");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.triageTab;
      tabBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      document.querySelectorAll("[data-triage-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.triagePanel !== key;
      });
    });
  });

  /* 9. Residential vs Commercial toggle */
  const segBtns = document.querySelectorAll("[data-segment-btn]");
  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const seg = btn.dataset.segmentBtn;
      segBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      document.querySelectorAll("[data-segment-panel]").forEach((p) => {
        p.hidden = p.dataset.segmentPanel !== seg;
      });
    });
  });

  /* 10. Financing payment estimator */
  const finAmount = document.getElementById("fin-amount");
  const finTerm = document.getElementById("fin-term");
  const finOut = document.getElementById("fin-monthly");
  if (finAmount && finTerm && finOut) {
    const updateFin = () => {
      const amt = Number(finAmount.value) || 6500;
      const months = Number(finTerm.value) || 60;
      const monthly = Math.round(amt / months);
      finOut.textContent = `$${monthly}/mo`;
      const amtLabel = document.getElementById("fin-amount-val");
      if (amtLabel) amtLabel.textContent = `$${amt.toLocaleString()}`;
    };
    finAmount.addEventListener("input", updateFin);
    finTerm.addEventListener("change", updateFin);
    updateFin();
  }

  /* 11. Short Quote / Online Scheduling Form + Hardened Validation & CRM Dispatch Preview */
  const allowBookingSubmit = makeLimiter(3, 60000);
  document.querySelectorAll("[data-booking-form]").forEach((form) => {
    const statusEl = form.querySelector(".form-status");
    const crmPre = document.getElementById("crm-preview-json");
    const issueSelect = form.querySelector('[name="issue"]');
    const timeSelect = form.querySelector('[name="time"]');
    const crmSelect = form.querySelector('[name="crm"]');

    /* Pre-fill issue if clicked from a coupon or service button (validated against select options) */
    document.querySelectorAll("[data-prefill-issue]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const wanted = trigger.dataset.prefillIssue || "";
        if (issueSelect && Array.from(issueSelect.options).some((o) => o.value === wanted)) {
          issueSelect.value = wanted;
        }
        track("coupon_or_service_prefill", { issue: wanted });
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const hp = form.querySelector('[name="company_website"]');
      if (hp && hp.value.trim() !== "") return;
      if (Date.now() - PAGE_LOADED_AT < 500) return;

      const fields = [
        { name: "name", max: 80, label: "Enter your name (2 to 80 characters)." },
        { name: "phone", max: 24, label: "Enter a valid 10-digit US phone number so we can call or text you." },
        { name: "address", max: 140, label: "Enter your street address or ZIP in Denver Metro." },
      ];

      const cleaned = Object.create(null);
      let valid = true;
      let firstInvalid = null;

      fields.forEach(({ name, max, label }) => {
        const input = form.querySelector(`[name="${name}"]`);
        const errEl = form.querySelector(`[data-err="${name}"]`);
        if (!input || !errEl) return;
        const val = cleanText(input.value, max, name !== "phone");
        const parsedPhone = name === "phone" ? parseUsPhone(val) : null;
        const ok = name === "phone" ? Boolean(parsedPhone) : val.length >= 2;
        input.setAttribute("aria-invalid", String(!ok));
        errEl.textContent = ok ? "" : label;
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = input;
        } else {
          cleaned[name] = name === "phone" ? parsedPhone : val;
        }
      });

      if (!valid) {
        firstInvalid?.focus();
        return;
      }

      if (!allowBookingSubmit()) {
        if (statusEl) {
          statusEl.textContent = "Too many requests in one minute. Please wait a moment or call (303) 555-0194 directly.";
          statusEl.classList.add("is-visible");
        }
        return;
      }

      const safeIssue = allowSelectValue(issueSelect, "General Service");
      const safeTime = allowSelectValue(timeSelect, "ASAP (24/7 Emergency Dispatch)");
      const safeCrm = allowSelectValue(crmSelect, "ServiceTitan Dispatch Webhook");
      const urgency =
        safeIssue.includes("Emergency") || safeIssue.includes("Burst Pipe") || safeIssue.includes("No Heat")
          ? "EMERGENCY_24_7"
          : "STANDARD";
      const pagePath = (window.location.pathname || "/").slice(0, 120);

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn?.textContent || "Request Confirmed Arrival Window";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving to Dispatch...";
      }

      let dbStatus = "SAVED";
      try {
        const code = await supabasePost("booking_requests", {
          customer_name: cleaned.name,
          phone: cleaned.phone,
          service_address: cleaned.address,
          issue: safeIssue,
          preferred_window: safeTime,
          crm_connector: safeCrm,
          urgency,
          page_path: pagePath,
        });
        dbStatus = `SAVED_SUPABASE_HTTP_${code}`;
      } catch {
        dbStatus = "OFFLINE_FALLBACK";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }

      const dispatch = {
        leadId: `RL-${Date.now().toString().slice(-5)}`,
        supabaseStatus: dbStatus,
        crmConnector: safeCrm,
        urgency,
        customer: {
          name: cleaned.name,
          phoneMasked: maskPhone(cleaned.phone),
          address: cleaned.address,
        },
        issue: safeIssue,
        preferredWindow: safeTime,
        rlsProtected: true,
      };

      if (crmPre) crmPre.textContent = JSON.stringify(dispatch, null, 2);
      if (statusEl) {
        statusEl.textContent =
          dbStatus.startsWith("SAVED")
            ? `Confirmed for ${cleaned.name} (${safeTime}). Saved securely to Ridgeline Dispatch (Supabase). For immediate emergencies call (303) 555-0194.`
            : `Could not reach dispatch server right now. Please call (303) 555-0194 directly for immediate 24/7 help.`;
        statusEl.classList.add("is-visible");
      }
      if (dbStatus.startsWith("SAVED")) {
        track("booking_submit", { issue: safeIssue, window: safeTime });
      }
    });
  });

  /* 12. Text-Us Quick Drawer -> Live Supabase sms_requests */
  const allowSmsSubmit = makeLimiter(3, 60000);
  const smsDrawer = document.getElementById("sms-drawer");
  const smsForm = document.getElementById("sms-form");
  const smsOut = document.getElementById("sms-status");
  let lastSmsTrigger = null;
  const closeSmsDrawer = (restoreFocus = false) => {
    if (!smsDrawer?.classList.contains("is-open")) return;
    smsDrawer.classList.remove("is-open");
    if (restoreFocus) lastSmsTrigger?.focus();
  };
  document.querySelectorAll("[data-open-sms]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!smsDrawer) return;
      const open = smsDrawer.classList.toggle("is-open");
      if (open) {
        lastSmsTrigger = btn;
        track("sms_open");
        smsDrawer.querySelector("input:not(.hp-field)")?.focus();
      }
    });
  });
  document.getElementById("sms-close")?.addEventListener("click", () => {
    closeSmsDrawer(true);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSmsDrawer(true);
  });
  smsForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const hp = smsForm.querySelector('[name="sms_company"]');
    if (hp && hp.value.trim() !== "") return;
    if (Date.now() - PAGE_LOADED_AT < 500) return;

    const parsedPhone = parseUsPhone(smsForm.querySelector('[name="sms_phone"]')?.value || "");
    if (!parsedPhone) {
      if (smsOut) smsOut.textContent = "Enter a valid 10-digit US mobile number to receive a text.";
      return;
    }
    if (!allowSmsSubmit()) {
      if (smsOut) smsOut.textContent = "Rate limit reached. Please wait a minute or call (303) 555-0194.";
      return;
    }
    const cleanMsg = cleanText(smsForm.querySelector('[name="sms_msg"]')?.value || "", 200, true);
    if (smsOut) smsOut.textContent = "Queueing text with Denver dispatch...";
    try {
      await supabasePost("sms_requests", {
        phone: parsedPhone,
        message: cleanMsg,
        page_path: (window.location.pathname || "/").slice(0, 120),
      });
      if (smsOut) {
        smsOut.textContent = `Text request saved to dispatch for ${maskPhone(parsedPhone)}. Typical reply time is under 4 minutes.`;
      }
      track("sms_submit");
    } catch {
      if (smsOut) smsOut.textContent = "Could not queue text right now. Please call (303) 555-0194 directly.";
    }
  });

  /* 12b. Live Published Reviews Hydration from Supabase public_reviews (safe DOM text nodes only) */
  const reviewFeed = document.querySelector(".review-feed");
  if (reviewFeed) {
    const limit = reviewFeed.children.length > 3 ? 6 : 3;
    fetch(
      `${SUPABASE_URL}/rest/v1/public_reviews?select=reviewer_name,location,platform,trade,rating,quote&order=created_at.desc&limit=${limit}`,
      { headers: { apikey: SUPABASE_KEY } }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (!Array.isArray(rows) || !rows.length) return;
        const frag = document.createDocumentFragment();
        rows.forEach((r) => {
          const article = document.createElement("article");
          article.className = "review-item";
          const bq = document.createElement("blockquote");
          bq.textContent = `"${cleanText(r.quote, 600, false)}"`;
          const meta = document.createElement("div");
          meta.className = "review-meta";
          const strong = document.createElement("strong");
          strong.textContent = cleanText(r.reviewer_name, 60, false);
          meta.append(
            strong,
            document.createTextNode(
              ` · ${cleanText(r.location, 60, false)} · ${cleanText(r.platform, 20, false)} (${cleanText(r.trade, 60, false)})`
            )
          );
          article.append(bq, meta);
          frag.appendChild(article);
        });
        reviewFeed.replaceChildren(frag);
        reviewFeed.dataset.supabaseSynced = "1";
      })
      .catch(() => {});
  }

  /* 13. Cookie Notice */
  const cookieBar = document.getElementById("cookie-bar");
  const cookieAccept = document.getElementById("cookie-accept");
  if (cookieBar && cookieAccept) {
    try {
      if (localStorage.getItem("ridgeline_cookie_ok") === "1") {
        cookieBar.hidden = true;
      }
      cookieAccept.addEventListener("click", () => {
        localStorage.setItem("ridgeline_cookie_ok", "1");
        cookieBar.hidden = true;
      });
    } catch {
      cookieAccept.addEventListener("click", () => {
        cookieBar.hidden = true;
      });
    }
  }
  /* 14. Site-Wide 3D Spatial Depth: 3D Hero Volumetric Particle Field + 3D Card Tilt & Mobile Scroll Perspective */
  const rmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 14a. 3D perspective snow-to-warm-ember depth field inside the 10k scroll hero */
  const pCanvas = document.querySelector(".hero-3d-canvas");
  if (pCanvas && hero) {
    const ctx = pCanvas.getContext("2d");
    const particles = Array.from({ length: 44 }, (_, i) => ({
      x: ((i * 73) % 100) / 100 * 2 - 1,
      y: ((i * 41) % 100) / 100 * 2 - 1,
      z: 0.25 + ((i * 19) % 100) / 100 * 0.95,
      vx: (((i * 29) % 100) / 100 - 0.5) * 0.08,
      vy: 0.14 + ((i * 53) % 100) / 100 * 0.18,
      vz: 0.06 + ((i * 17) % 100) / 100 * 0.09,
      r: 1.4 + ((i * 13) % 10) * 0.22,
    }));

    let pW = 0, pH = 0, pRaf = null, pLast = 0, pVisible = true;
    const resizeParticles = () => {
      const rect = pCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      pW = Math.max(200, Math.round(rect.width * dpr));
      pH = Math.max(200, Math.round(rect.height * dpr));
      if (pCanvas.width !== pW || pCanvas.height !== pH) {
        pCanvas.width = pW;
        pCanvas.height = pH;
      }
    };

    const drawParticles = (now) => {
      if (!ctx || !pVisible || document.hidden || rmMotion.matches) {
        pRaf = null;
        pLast = 0;
        return;
      }
      const dt = Math.min(0.06, (now - (pLast || now)) / 1000);
      pLast = now;
      resizeParticles();
      ctx.clearRect(0, 0, pW, pH);

      /* Read scroll progress (0 = freezing winter night -> 1 = warm home restored) */
      const headerH = document.querySelector(".site-header")?.offsetHeight || 0;
      const rect = hero.getBoundingClientRect();
      const range = Math.max(1, hero.offsetHeight - (window.innerHeight - headerH));
      const p = Math.min(1, Math.max(0, (headerH - rect.top) / range));
      const warmMix = Math.min(1, Math.max(0, (p - 0.42) / 0.48));

      for (const pt of particles) {
        /* Cold snow drifts down & forward; warm embers rise softly upward */
        const dirY = 1 - warmMix * 1.65;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dirY * dt;
        pt.z -= pt.vz * dt;
        if (pt.z < 0.14) {
          pt.z = 1.18;
          pt.x = Math.random() * 2 - 1;
          pt.y = dirY >= 0 ? -1.05 : 1.05;
        }
        if (pt.y > 1.2) pt.y = -1.1;
        if (pt.y < -1.2) pt.y = 1.1;
        if (pt.x > 1.2) pt.x = -1.2;
        if (pt.x < -1.2) pt.x = 1.2;

        const scale = 0.72 / pt.z;
        const sx = (pt.x * scale * 0.55 + 0.5) * pW;
        const sy = (pt.y * scale * 0.55 + 0.5) * pH;
        const radius = Math.min(5.2, pt.r * scale);
        const alpha = Math.min(0.75, Math.max(0.08, (1.2 - pt.z) * 0.62));

        const rCol = Math.round(212 + warmMix * 43);
        const gCol = Math.round(230 - warmMix * 56);
        const bCol = Math.round(255 - warmMix * 165);
        ctx.fillStyle = `rgba(${rCol},${gCol},${bCol},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      pCanvas.dataset.particlesActive = "1";
      pRaf = requestAnimationFrame(drawParticles);
    };

    const pIo = new IntersectionObserver(
      (entries) => {
        pVisible = entries[0]?.isIntersecting ?? true;
        if (pVisible && !rmMotion.matches && pRaf === null) pRaf = requestAnimationFrame(drawParticles);
      },
      { threshold: 0 }
    );
    pIo.observe(hero);
    if (!rmMotion.matches) pRaf = requestAnimationFrame(drawParticles);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && pVisible && !rmMotion.matches && pRaf === null) {
        pRaf = requestAnimationFrame(drawParticles);
      }
    });
    rmMotion.addEventListener("change", () => {
      if (!rmMotion.matches && pVisible && pRaf === null) pRaf = requestAnimationFrame(drawParticles);
      else if (ctx) ctx.clearRect(0, 0, pW, pH);
    });
  }

  /* 14b. Interactive 3D tilt + specular sheen (desktop pointer) & scroll-driven 3D pitch (mobile/all) */
  const tiltCards = Array.from(document.querySelectorAll(".tilt-3d"));
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !rmMotion.matches) {
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (rmMotion.matches) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width);
        const py = (e.clientY - r.top) / Math.max(1, r.height);
        card.style.setProperty("--rx", `${((0.5 - py) * 7.5).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
        card.style.setProperty("--ty", "-3px");
        card.style.setProperty("--tz", "10px");
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--glare", "1");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--ty", "0px");
        card.style.setProperty("--tz", "0px");
        card.style.setProperty("--glare", "0");
      });
    });
  }

  /* Subtle mobile-first scroll-driven 3D viewport pitch on depth cards */
  const depthCards = Array.from(document.querySelectorAll("[data-depth-card]"));
  if (depthCards.length && !finePointer) {
    let depthScheduled = false;
    const updateScrollDepth = () => {
      depthScheduled = false;
      if (rmMotion.matches) {
        depthCards.forEach((c) => {
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--glare", "0");
        });
        return;
      }
      const vh = window.innerHeight || 812;
      for (const card of depthCards) {
        const r = card.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) continue;
        const center = (r.top + r.height * 0.5) / vh;
        const delta = Math.max(-1, Math.min(1, center - 0.5));
        card.style.setProperty("--rx", `${(-delta * 4.5).toFixed(2)}deg`);
        card.style.setProperty("--gy", `${(50 - delta * 35).toFixed(1)}%`);
        card.style.setProperty("--glare", `${(0.45 - Math.abs(delta) * 0.35).toFixed(2)}`);
      }
    };
    const onDepthScroll = () => {
      if (depthScheduled) return;
      depthScheduled = true;
      requestAnimationFrame(updateScrollDepth);
    };
    window.addEventListener("scroll", onDepthScroll, { passive: true });
    updateScrollDepth();
  }

  /* Strict allowlisted live prospect preview (?p=<slug>) */
  const DENVER_PREVIEWS = Object.create(null);
  DENVER_PREVIEWS["right-away"] = { full: "Right Away Heating & Cooling", short: "Right Away", sub: "Heating & Cooling", phone: "(720) 646-1962", tel: "tel:+17206461962" };
  DENVER_PREVIEWS["innovative"] = { full: "Innovative Plumbing & Heating", short: "Innovative", sub: "Plumbing & Heating", phone: "(720) 287-2562", tel: "tel:+17202872562" };
  DENVER_PREVIEWS["valiant"] = { full: "Valiant Air", short: "Valiant Air", sub: "Heating & Cooling", phone: "(303) 752-6633", tel: "tel:+13037526633" };
  DENVER_PREVIEWS["lakewood"] = { full: "Lakewood Plumbing & Heating", short: "Lakewood", sub: "Plumbing & Heating", phone: "(303) 233-7007", tel: "tel:+13032337007" };
  DENVER_PREVIEWS["befort"] = { full: "Befort Plumbing & Heating", short: "Befort", sub: "Plumbing & Heating", phone: "(303) 366-2433", tel: "tel:+13033662433" };
  DENVER_PREVIEWS["prime"] = { full: "Prime Plumbing & Heating", short: "Prime", sub: "Plumbing & Heating", phone: "(720) 542-8153", tel: "tel:+17205428153" };
  DENVER_PREVIEWS["kerwin"] = { full: "Kerwin Plumbing & Heating", short: "Kerwin", sub: "Plumbing & Heating", phone: "(303) 466-3581", tel: "tel:+13034663581" };
  DENVER_PREVIEWS["bill-smith"] = { full: "Bill Smith Plumbing & Heating", short: "Bill Smith", sub: "Plumbing & Heating", phone: "(303) 781-7856", tel: "tel:+13037817856" };

  try {
    const slug = new URLSearchParams(window.location.search).get("p") || "";
    if (Object.prototype.hasOwnProperty.call(DENVER_PREVIEWS, slug)) {
      const cfg = DENVER_PREVIEWS[slug];
      const bar = document.createElement("div");
      bar.className = "prospect-preview-bar";
      bar.textContent = `Custom Mobile Preview Prepared for ${cfg.full} · Tap Any Button to Test`;
      document.body.insertBefore(bar, document.body.firstChild);

      const bn = document.querySelector(".brand-name");
      const bs = document.querySelector(".brand-sub");
      if (bn) bn.textContent = cfg.short;
      if (bs) bs.textContent = cfg.sub;
      document.title = `24/7 ${cfg.sub} in Denver | ${cfg.full}`;

      const eb = document.querySelector('[data-track="emergency_banner"]');
      if (eb) eb.textContent = cfg.phone;
      const hc = document.querySelector(".header-call-btn span");
      if (hc) hc.textContent = cfg.phone;
      document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
        a.setAttribute("href", cfg.tel);
      });
    }
  } catch (_) {}
})();
