import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE = join(__dirname, "..", "site");

function walkHtml(dir, list = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walkHtml(full, list);
    else if (entry.endsWith(".html")) list.push(full);
  }
  return list;
}

test("all 23 expected static pages, sitemap, and robots.txt exist", () => {
  const htmlFiles = walkHtml(SITE);
  assert.ok(htmlFiles.length >= 23, `Expected >=23 HTML pages, got ${htmlFiles.length}`);
  assert.ok(existsSync(join(SITE, "sitemap.xml")), "sitemap.xml missing");
  assert.ok(existsSync(join(SITE, "robots.txt")), "robots.txt missing");
  assert.ok(!existsSync(join(SITE, "review")), "review folder must not live inside deploy site/");
  assert.ok(!existsSync(join(SITE, "assets", "studio-3d.js")), "removed equipment widget script must not exist");
});

test("copy gate: zero em dashes and zero banned AI stock words across every HTML page", () => {
  const banned = /\b(leverage|seamless|empower|unlock|robust|actionable|data-driven|solutions|testament|landscape|delve|elevate)\b/i;
  for (const file of walkHtml(SITE)) {
    const content = readFileSync(file, "utf8");
    assert.ok(!content.includes("\u2014"), `Em dash found in ${file}`);
    const match = content.match(banned);
    assert.equal(match, null, `Banned word "${match?.[0]}" found in ${file}`);
  }
});

test("SEO, sticky click-to-call, schema markup, and accessibility landmarks exist on every page", () => {
  for (const file of walkHtml(SITE)) {
    const html = readFileSync(file, "utf8");
    assert.match(html, /<title>.+<\/title>/, `Missing title in ${file}`);
    assert.match(html, /application\/ld\+json/, `Missing JSON-LD schema in ${file}`);
    if (file.includes("demos")) {
      assert.match(html, /href="tel:\+1\d{10}"/, `Missing click-to-call in ${file}`);
    } else {
      assert.match(html, /href="tel:\+13035550194"/, `Missing click-to-call in ${file}`);
    }
    assert.match(html, /<main id="main" tabindex="-1">/, `Missing main landmark in ${file}`);
  }
});

test("site-wide 3D spatial depth is active without any standalone equipment viewer widget", () => {
  const home = readFileSync(join(SITE, "index.html"), "utf8");
  const gallery = readFileSync(join(SITE, "gallery", "index.html"), "utf8");
  assert.ok(!home.includes("Inspect Our Equipment in Live 3D"), "Standalone 3D equipment section must be removed from Home");
  assert.ok(!gallery.includes("Inspect Our Equipment in Live 3D"), "Standalone 3D equipment section must be removed from Gallery");
  assert.match(home, /hero-3d-canvas/, "Missing 3D hero volumetric depth canvas");
  assert.match(home, /tilt-3d/, "Missing site-wide 3D depth card classes");
});

test("security gate: strict zero-unsafe-inline CSP, zero DOM sinks, bounded inputs, safe JSON-LD, and host headers", () => {
  const appJs = readFileSync(join(SITE, "assets", "app.js"), "utf8");
  assert.ok(
    !/\b(innerHTML|outerHTML|document\.write|insertAdjacentHTML|eval|new Function)\b/.test(appJs),
    "Unsafe DOM/code execution sink found in app.js"
  );
  assert.ok(!/Object\.fromEntries/.test(appJs), "Avoid untrusted Object.fromEntries on FormData in app.js");
  assert.ok(!/sb_secret_|service_role/i.test(appJs), "Never expose Supabase secret or service_role keys in client code");
  assert.match(appJs, /https:\/\/agiyhuaigqrcmccbdgzw\.supabase\.co/, "Missing linked Supabase project URL in app.js");

  for (const file of walkHtml(SITE)) {
    const html = readFileSync(file, "utf8");
    assert.ok(!/\sstyle\s*=\s*["']/i.test(html), `Inline style= attribute found in ${file}`);
    assert.ok(!/\son[a-z]+\s*=/i.test(html), `Inline event handler found in ${file}`);
    assert.ok(!/javascript:/i.test(html), `javascript: URI found in ${file}`);
    assert.match(html, /http-equiv="Content-Security-Policy"/i, `Missing CSP meta in ${file}`);
    assert.ok(!/unsafe-inline|unsafe-eval/i.test(html), `Weak CSP directive found in ${file}`);
    assert.match(html, /name="referrer"\s+content="strict-origin-when-cross-origin"/i, `Missing Referrer-Policy meta in ${file}`);
    assert.ok(!/<input(?![^>]*maxlength)[^>]*type="(text|tel|email|search)"/i.test(html), `Unbounded input missing maxlength in ${file}`);
    for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
      assert.ok(!/[<>]|\u2028|\u2029/.test(m[1]), `Unescaped script breakout char in JSON-LD of ${file}`);
    }
  }

  for (const cfg of ["vercel.json", "_headers", ".htaccess", ".well-known/security.txt"]) {
    const fp = join(SITE, cfg);
    assert.ok(existsSync(fp), `Missing deploy security file: ${cfg}`);
  }
  for (const cfg of ["vercel.json", "_headers", ".htaccess"]) {
    const txt = readFileSync(join(SITE, cfg), "utf8");
    for (const header of ["frame-ancestors 'none'", "Strict-Transport-Security", "X-Frame-Options", "X-Content-Type-Options", "Permissions-Policy", "Cross-Origin-Opener-Policy"]) {
      assert.ok(txt.includes(header), `${cfg} missing security header ${header}`);
    }
  }
});
