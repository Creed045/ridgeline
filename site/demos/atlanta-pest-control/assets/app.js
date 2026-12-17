(function () {
  "use strict";

  if (window.top !== window.self) {
    try { window.top.location = window.self.location.href; } catch (_) {}
  }

  var ATLANTA_PREVIEWS = Object.create(null);
  ATLANTA_PREVIEWS["vex"] = { name: "Vex Pest Control", area: "Cumming & North Atlanta, GA", phone: "(770) 205-4242", tel: "tel:+17702054242", sms: "sms:+17702054242" };
  ATLANTA_PREVIEWS["corsello"] = { name: "Corsello & Sons Pest Control", area: "Atlanta, Marietta & Decatur, GA", phone: "(678) 476-9272", tel: "tel:+16784769272", sms: "sms:+16784769272" };
  ATLANTA_PREVIEWS["brady"] = { name: "Brady Pest Control", area: "Lawrenceville & Metro Atlanta, GA", phone: "(404) 906-5677", tel: "tel:+14049065677", sms: "sms:+14049065677" };
  ATLANTA_PREVIEWS["aatermite"] = { name: "A&A Termite & Pest Control", area: "Marietta & Greater Atlanta, GA", phone: "(770) 578-0443", tel: "tel:+17705780443", sms: "sms:+17705780443" };
  ATLANTA_PREVIEWS["southernpro"] = { name: "Southern Pro Termite & Pest", area: "Metro Atlanta & Northwest GA", phone: "(678) 901-3300", tel: "tel:+16789013300", sms: "sms:+16789013300" };
  ATLANTA_PREVIEWS["turin"] = { name: "Turin Pest Control", area: "Peachtree City & South Atlanta, GA", phone: "(404) 720-0724", tel: "tel:+14047200724", sms: "sms:+14047200724" };
  ATLANTA_PREVIEWS["alpha"] = { name: "Alpha Pest & Wildlife Solutions", area: "Marietta & Metro Atlanta, GA", phone: "(770) 294-9928", tel: "tel:+17702949928", sms: "sms:+17702949928" };
  ATLANTA_PREVIEWS["kellco"] = { name: "Kellco Pest Control", area: "Peachtree City & Metro Atlanta, GA", phone: "(404) 762-9429", tel: "tel:+14047629429", sms: "sms:+14047629429" };
  ATLANTA_PREVIEWS["ennis"] = { name: "Ennis Exterminating", area: "Peachtree City & South Metro, GA", phone: "(770) 716-0867", tel: "tel:+17707160867", sms: "sms:+17707160867" };
  ATLANTA_PREVIEWS["drpest"] = { name: "Dr. Pest Solutions", area: "Cumming & North Metro Atlanta, GA", phone: "(833) 302-7378", tel: "tel:+18333027378", sms: "sms:+18333027378" };

  try {
    var slug = new URLSearchParams(window.location.search).get("p") || "";
    if (Object.prototype.hasOwnProperty.call(ATLANTA_PREVIEWS, slug)) {
      var cfg = ATLANTA_PREVIEWS[slug];
      var bar = document.createElement("div");
      bar.className = "preview-bar";
      bar.textContent = "Custom Mobile Preview Prepared for " + cfg.name + " · Tap Any Button to Test";
      document.body.insertBefore(bar, document.body.firstChild);

      var bn = document.getElementById("brand-title");
      var ba = document.getElementById("brand-area");
      var fb = document.getElementById("footer-brand");
      if (bn) bn.textContent = cfg.name;
      if (ba) ba.textContent = cfg.area;
      if (fb) fb.textContent = cfg.name + " · Same-Day Metro Atlanta Pest, Termite & Wildlife Dispatch · " + cfg.phone;
      document.title = "Same-Day Pest & Termite Control in Atlanta | " + cfg.name;

      document.querySelectorAll("[data-phone-text]").forEach(function (el) {
        el.textContent = "Call " + cfg.phone;
      });
      document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
        a.setAttribute("href", cfg.tel);
      });
      document.querySelectorAll('a[href^="sms:"]').forEach(function (a) {
        a.setAttribute("href", cfg.sms);
      });
    }
  } catch (_) {}

  var PRICES = Object.create(null);
  PRICES["ants-roaches"] = { range: "$129 initial interior + perimeter flush ($45/mo optional quarterly shield)", eta: "Same-day arrival across Metro Atlanta" };
  PRICES["termites"] = { range: "$690 to $1,450 Sentricon / Termidor liquid perimeter barrier + Official GA Termite Letter", eta: "Free moisture & foundation check today" };
  PRICES["rodents"] = { range: "$245 to $680 attic/crawlspace entry-point exclusion + trapping & sanitization", eta: "Same-day wildlife & rodent specialist" };
  PRICES["mosquitoes"] = { range: "$69 to $95 per yard mist treatment (kid & pet friendly botanical option available)", eta: "Next-day yard barrier" };

  var calcIssue = document.getElementById("calc-issue");
  var calcHome = document.getElementById("calc-size");
  var calcOut = document.getElementById("calc-output");

  function updateCalc() {
    if (!calcIssue || !calcOut) return;
    var key = Object.prototype.hasOwnProperty.call(PRICES, calcIssue.value) ? calcIssue.value : "ants-roaches";
    var prefix = calcHome && calcHome.value === "large" ? "3,000+ sq ft home: " : "Under 3,000 sq ft home: ";
    calcOut.textContent = prefix + PRICES[key].range + " | Dispatch: " + PRICES[key].eta;
  }

  if (calcIssue) calcIssue.addEventListener("change", updateCalc);
  if (calcHome) calcHome.addEventListener("change", updateCalc);
  updateCalc();

  function cleanText(val, max) {
    return String(val || "").replace(/^[\s=+\-@|\t\r\n]+/, "").trim().slice(0, max);
  }

  var form = document.getElementById("dispatch-form");
  var statusBox = document.getElementById("dispatch-status");
  var lastSubmit = 0;

  if (form && statusBox) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var now = Date.now();
      if (now - lastSubmit < 8000) {
        statusBox.textContent = "Request already logged. Need immediate dispatch? Tap Call Now.";
        statusBox.classList.remove("hidden");
        return;
      }
      var name = cleanText(form.elements.namedItem("name")?.value, 80);
      var phone = cleanText(form.elements.namedItem("phone")?.value, 24);
      var city = cleanText(form.elements.namedItem("city")?.value, 40);
      var digits = phone.replace(/\D/g, "");
      if (!name || digits.length < 10) {
        statusBox.textContent = "Please enter your name and a valid 10-digit callback number.";
        statusBox.classList.remove("hidden");
        return;
      }
      lastSubmit = now;
      var masked = "(***) ***-" + digits.slice(-4);
      statusBox.textContent = "Same-day inspection reserved for " + name + " in " + (city || "Metro Atlanta") + ". Licensed tech texting " + masked + " within 10 minutes.";
      statusBox.classList.remove("hidden");
      form.reset();
    });
  }
})();
