// Browser acceptance checks. NOT part of `npm test`.
// Usage: BASE=http://localhost:3102 PW=<dir containing node_modules/playwright-core> node tests/e2e/run.mjs
// Needs a production server already running (npm run build && npx next start -p 3102) and Google Chrome.
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
const PW = process.env.PW;
if (!PW) {
  console.error("Set PW to a folder containing node_modules/playwright-core (npm i playwright-core in a temp folder).");
  process.exit(2);
}
const { chromium } = createRequire(PW + "/package.json")("playwright-core");
const BASE = process.env.BASE ?? "http://localhost:3102";
const CHROME = process.env.CHROME ?? "/usr/bin/google-chrome";
const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const NOGL = ["--disable-gpu", "--disable-3d-apis", "--disable-webgl"];

const results = [];
const check = (id, name, ok, detail = "") => {
  results.push({ id, name, ok });
  console.log(`${ok ? "PASS" : "FAIL"} ${id} ${name}${detail ? " :: " + detail : ""}`);
};

async function open(ctxOpts = {}, args = GL, goto = true) {
  const browser = await chromium.launch({ executablePath: CHROME, args });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOpts });
  const page = await ctx.newPage();
  const errors = [];
  const reqs = [];
  page.on("pageerror", (e) => errors.push("pageerror " + e.message));
  page.on("console", (m) => m.type() === "error" && errors.push("console " + m.text()));
  page.on("request", (r) => reqs.push(r));
  if (goto) {
    await page.addInitScript(() => {
      window.__lcp = 0;
      window.__cls = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls += e.value))).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(BASE, { waitUntil: "load" });
  }
  return { browser, page, errors, reqs };
}
const settle = (page, ms = 3500) => page.waitForTimeout(ms);
const FORBID = /[‒-―⸺⸻﹘﹣－]|[\p{Extended_Pictographic}]/u;

// ---- Desktop, WebGL on
{
  const { browser, page, errors } = await open();
  const early = await page.evaluate(() => ({
    h1: !!document.querySelector("h1")?.textContent?.trim(),
    cta: [...document.querySelectorAll("a,button")].some((e) => e.closest("#accueil") && /\S/.test(e.textContent)),
    loader: !!document.querySelector(".loading-screen"),
  }));
  await settle(page);
  const s = await page.evaluate(() => ({
    canvas: !!document.querySelector("canvas"),
    scene: document.documentElement.dataset.scene,
    lcp: window.__lcp, cls: window.__cls,
    loaderGone: !document.querySelector(".loading-screen"),
    h1: document.querySelector("h1")?.textContent,
    sw: document.documentElement.scrollWidth, iw: innerWidth,
  }));
  check("AC-1", "hero has title, CTA, 3D canvas", early.h1 && early.cta && s.canvas && s.scene === "on", JSON.stringify({ early, canvas: s.canvas, scene: s.scene }));
  check("AC-1", "LCP < 2500 ms (local prod, software GL)", s.lcp > 0 && s.lcp < 2500, "lcp=" + Math.round(s.lcp));
  await page.waitForTimeout(2500);
  const gone = await page.evaluate(() => !document.querySelector(".loading-screen"));
  check("AC-14", "loader existed at first paint then disappeared", early.loader && gone, JSON.stringify({ early: early.loader, gone }));
  check("AC-14", "no layout shift (CLS < 0.01)", s.cls < 0.01, "cls=" + s.cls);

  // AC-14 real progress: aria-valuenow monotone and reaches 100 (sampled on a fresh load)
  const o2 = await open({}, GL, false);
  const p2 = o2.page;
  await p2.addInitScript(() => {
    window.__vals = [];
    const rec = () => {
      const e = document.querySelector(".loading-screen");
      const v = e ? +e.getAttribute("aria-valuenow") : -1;
      if (window.__vals.at(-1) !== v) window.__vals.push(v);
    };
    new MutationObserver(rec).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-valuenow"] });
    document.addEventListener("DOMContentLoaded", rec);
  });
  await p2.goto(BASE);
  await p2.waitForTimeout(9000);
  const all = await p2.evaluate(() => window.__vals);
  const removed = await p2.evaluate(() => !document.querySelector(".loading-screen"));
  const vals = all.filter((v) => v >= 0);
  const mono = vals.every((v, i) => i === 0 || v >= vals[i - 1]);
  check("AC-14", "loader progress is real: monotone, within 0..100, more than one value, then removed", vals.length > 0 && mono && vals[0] <= 5 && Math.max(...vals) <= 100 && new Set(vals).size >= 2 && removed, `seq=${vals.join(">")} samples=${vals.length} first=${vals[0]} max=${Math.max(...vals)} distinct=${[...new Set(vals)].join("/")}`);
  await o2.browser.close();

  // AC-3 / AC-4: anatomy panels
  const geo = await page.evaluate(() => {
    const a = document.getElementById("anatomie");
    const r = a.getBoundingClientRect();
    return { top: r.top + scrollY, h: r.height, vh: innerHeight };
  });
  const activeAt = async (p) => {
    await page.evaluate(([y]) => window.scrollTo(0, y), [geo.top + p * (geo.h - geo.vh)]);
    await page.waitForTimeout(900);
    return page.evaluate(() => {
      const act = [...document.querySelectorAll("[data-panel]")].filter((e) => e.dataset.active === "true");
      const v = act.map((e) => ({ id: e.dataset.panel, vis: getComputedStyle(e).visibility, op: +getComputedStyle(e).opacity, txt: e.innerText }));
      return v;
    });
  };
  const seq = [];
  for (const p of [0.02, 0.3, 0.55, 0.8]) seq.push(await activeAt(p));
  const ids = seq.map((s) => s.map((x) => x.id).join(","));
  check("AC-3", "4 progress points show m1..m4 one at a time", JSON.stringify(ids) === JSON.stringify(["m1", "m2", "m3", "m4"]), ids.join("|"));
  check("AC-3", "active panel is visible and has name, function, tolerance", seq.every((s) => s[0] && s[0].vis !== "hidden" && s[0].op > 0.5 && /Tol/i.test(s[0].txt) && s[0].txt.length > 60));
  check("AC-3", "panel texts are distinct", new Set(seq.map((s) => s[0]?.txt)).size === 4);
  const back = [];
  for (const p of [0.55, 0.3, 0.02]) back.push((await activeAt(p)).map((x) => x.id).join(","));
  check("AC-4", "scrolling back replays panels in reverse (m3,m2,m1)", JSON.stringify(back) === JSON.stringify(["m3", "m2", "m1"]), back.join("|"));

  // AC-2 continuity: canvas pixels change progressively with scroll, no sudden full change between tiny steps
  const sig = async () => {
    const b64 = (await page.screenshot({ type: "png" })).toString("base64");
    return page.evaluate(async (b64) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const t = document.createElement("canvas"); t.width = 48; t.height = 30;
      const x = t.getContext("2d"); x.drawImage(img, 0, 0, 48, 30);
      return [...x.getImageData(0, 0, 48, 30).data];
    }, b64);
  };
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(900);
  const diff = (a, b) => (a && b ? a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length : -1);
  const frames = [];
  for (let i = 0; i < 12; i++) {
    await page.evaluate(([y]) => window.scrollTo(0, y), [geo.top + (i / 11) * 0.6 * (geo.h - geo.vh)]);
    await page.waitForTimeout(700);
    frames.push(await sig());
  }
  const steps = frames.slice(1).map((f, i) => diff(frames[i], f));
  check("AC-2", "viewport changes with scroll, progressively (no single step dominates the total)", steps.some((d) => d > 0.5) && Math.max(...steps) < 0.8 * steps.reduce((a, b) => a + b, 0), "steps=" + steps.map((d) => d.toFixed(1)).join(","));

  // EC-2 inertial / very fast scroll: no errors, page still scrolls, no console errors
  await page.mouse.move(700, 450);
  for (let i = 0; i < 25; i++) await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(1500);
  for (let i = 0; i < 25; i++) await page.mouse.wheel(0, -6000);
  await page.waitForTimeout(1500);
  const ec2 = await page.evaluate(() => ({ y: scrollY, section: document.documentElement.dataset.section }));
  check("EC-2", "very fast wheel both ways keeps page sane, no errors", ec2.y >= 0 && errors.length === 0 && ec2.section === "hero", JSON.stringify(ec2) + " errors=" + errors.length);

  // EC-3 resize without reload
  const navBefore = await page.evaluate(() => performance.getEntriesByType("navigation").length);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(1200);
  const small = await page.evaluate(() => { const c = document.querySelector("canvas"); return { cw: c?.clientWidth, sw: document.documentElement.scrollWidth, iw: innerWidth }; });
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(1200);
  const land = await page.evaluate(() => { const c = document.querySelector("canvas"); return { cw: c?.clientWidth, sw: document.documentElement.scrollWidth, iw: innerWidth }; });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(1200);
  const big = await page.evaluate(() => { const c = document.querySelector("canvas"); return { cw: c?.clientWidth, sw: document.documentElement.scrollWidth, iw: innerWidth, nav: performance.getEntriesByType("navigation").length }; });
  check("EC-3", "canvas follows viewport on resize/rotate, no overflow, no reload", small.cw === 390 && land.cw === 844 && big.cw === 1440 && small.sw <= 390 && land.sw <= 844 && big.nav === navBefore, JSON.stringify({ small, land, big }));

  // EC-4 background tab
  const other = await page.context().newPage();
  await other.goto("about:blank"); await other.bringToFront(); await page.waitForTimeout(2500);
  await page.bringToFront(); await page.waitForTimeout(1500);
  const ec4 = await page.evaluate(() => ({ vis: document.visibilityState, canvas: !!document.querySelector("canvas") }));
  check("EC-4", "after background and return: canvas alive, no errors", ec4.canvas && ec4.vis === "visible" && errors.length === 0, JSON.stringify(ec4) + " errors=" + errors.length);

  // AC-13 rendered page text and attributes
  const rendered = await page.evaluate(() => {
    const out = [document.body.innerText, document.title];
    document.querySelectorAll("[alt],[aria-label],[title],meta[name=description]").forEach((e) => out.push(e.getAttribute("alt") ?? "", e.getAttribute("aria-label") ?? "", e.getAttribute("title") ?? "", e.getAttribute("content") ?? ""));
    return out.join("\n");
  });
  check("AC-13", "rendered text, alt, aria-label, title, meta has no dash/emoji", !FORBID.test(rendered), (rendered.match(FORBID) ?? [""])[0]);

  // BR-2: fonts and light only
  const br = await page.evaluate(() => ({ ff: getComputedStyle(document.body).fontFamily, bg: getComputedStyle(document.documentElement).backgroundColor, cs: getComputedStyle(document.documentElement).colorScheme }));
  check("BR-2", "Montserrat body font, light background", /montserrat/i.test(br.ff) && br.bg.match(/\d+/g).slice(0, 3).every((n) => +n > 200), JSON.stringify(br));
  check("EC-1/AC-1", "no console or page errors during desktop session", errors.length === 0, errors.join(" | ").slice(0, 300));
  await browser.close();
}

// ---- EC-1 context loss
{
  const { browser, page, errors } = await open();
  await settle(page);
  await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    gl.getExtension("WEBGL_lose_context").loseContext();
  });
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => ({ webgl: document.documentElement.dataset.webgl, scene: document.documentElement.dataset.scene, poster: getComputedStyle(document.querySelector(".poster")).visibility, op: getComputedStyle(document.querySelector(".poster")).opacity, h1: !!document.querySelector("h1") }));
  check("EC-1", "context loss switches to poster, no unhandled error", r.webgl === "false" && r.scene === "off" && r.poster === "visible" && errors.length === 0, JSON.stringify(r) + " errors=" + errors.join("|"));
  await browser.close();
}

// ---- AC-6 / AC-7 mobile no WebGL
{
  const { browser, page, errors } = await open({}, NOGL);
  await settle(page, 2500);
  const r = await page.evaluate(() => ({ canvas: !!document.querySelector("canvas"), webgl: document.documentElement.dataset.webgl, poster: getComputedStyle(document.querySelector(".poster")).visibility, loader: !!document.querySelector(".loading-screen"), h1: document.querySelector("h1")?.innerText, form: !!document.querySelector("#f-email"), panels: document.querySelectorAll("[data-panel]").length }));
  check("AC-6", "no WebGL: poster shown, no canvas, loader gone, content usable", !r.canvas && r.webgl === "false" && r.poster === "visible" && !r.loader && !!r.h1 && r.form && r.panels === 4, JSON.stringify(r));
  const pw = await page.evaluate(() => { const i = document.querySelector(".poster"); return i.complete && i.naturalWidth > 0; });
  check("AC-6", "poster image actually loads", pw);
  // all four panels readable (not clipped/hidden) without 3D
  const readable = await page.evaluate(() => [...document.querySelectorAll("[data-panel]")].map((p) => { const s = getComputedStyle(p), r = p.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && r.height > 20; }));
  check("AC-6/BR-4", "all 4 anatomy panels readable with fallback", readable.every(Boolean), JSON.stringify(readable));
  check("AC-6", "no errors in fallback", errors.length === 0, errors.join("|").slice(0, 200));
  await browser.close();
}
{
  const { browser, page } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await settle(page, 3000);
  const out = [];
  for (const y of [0, 800, 2000, 4000, 6500, 9000, 99999]) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(350);
    out.push(await page.evaluate(() => [document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth]));
  }
  check("AC-7", "390 px: no horizontal overflow at 7 scroll positions", out.every(([a, b, w]) => a <= w && b <= w), JSON.stringify(out));
  const cv = await page.evaluate(() => { const c = document.querySelector("canvas"); return c ? { w: c.width, cw: c.clientWidth, dpr: c.width / c.clientWidth } : null; });
  check("AC-7", "canvas DPR capped at 1.5 on mobile", cv && cv.dpr <= 1.5 + 0.01, JSON.stringify(cv));
  const q = await page.evaluate(() => document.documentElement.dataset.webgl);
  check("AC-7", "scene runs on mobile viewport", q === "true");
  await browser.close();
}

// ---- AC-5 reduced motion
{
  const { browser, page, errors } = await open({ reducedMotion: "reduce" });
  await settle(page, 3000);
  const r = await page.evaluate(() => ({ motion: document.documentElement.dataset.motion, lenis: document.documentElement.classList.contains("lenis"), y0: scrollY }));
  await page.waitForTimeout(2500);
  const y1 = await page.evaluate(() => scrollY);
  check("AC-5", "reduced motion flagged, no smooth-scroll lib active, no auto scroll", r.motion === "reduced" && !r.lenis && r.y0 === y1, JSON.stringify({ ...r, y1 }));
  const st = await page.evaluate(() => [...document.querySelectorAll("[data-panel]")].map((p) => ({ pos: getComputedStyle(p).position, vis: getComputedStyle(p).visibility })));
  const sticky = await page.evaluate(() => getComputedStyle(document.querySelector(".anatomy-sticky")).position);
  check("AC-5", "static views: anatomy not pinned/scrubbed, all panels reachable", sticky !== "sticky" || st.every((p) => p.vis !== "hidden"), JSON.stringify({ sticky, st }));
  const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  check("AC-5", "no infinite CSS animations running", anims === 0, "running=" + anims);
  // the 3D scene must stay still: canvas signature identical across 2 s without scrolling
  const sig = async () => (await page.screenshot({ type: "png" })).toString("base64");
  const a = await sig(); await page.waitForTimeout(2000); const b = await sig();
  check("AC-5", "object stays fixed (no idle rotation) while not scrolling", a === b, "screenshot equality");
  check("AC-5", "no errors", errors.length === 0, errors.join("|").slice(0, 200));
  await browser.close();
}

// ---- AC-9/10 form in real browser, AC-11 keyboard
{
  const { browser, page, reqs } = await open();
  await settle(page, 2500);
  await page.evaluate(() => document.getElementById("contact").scrollIntoView());
  await page.waitForTimeout(1200);
  const before = reqs.length;
  await page.fill("#f-email", "nom@exemple");
  const dis = await page.evaluate(() => document.querySelector("button[type=submit]").disabled);
  const err = await page.textContent("#e-email");
  check("AC-9", "browser: invalid e-mail disables submit and shows message", dis && err.trim().length > 10, err);
  await page.fill("#f-name", "Lea Martin"); await page.fill("#f-email", "lea@exemple.fr"); await page.fill("#f-message", "Une piece de douze millimetres a controler.");
  await page.click("button[type=submit]"); await page.waitForTimeout(600);
  const done = await page.evaluate(() => !!document.querySelector(".form-done"));
  const ext = reqs.slice(before).filter((r) => !r.url().startsWith(BASE) || r.method() !== "GET");
  check("AC-10", "browser: success state and no external or non-GET request", done && ext.length === 0, ext.map((r) => r.method() + " " + r.url()).join(","));
  const all = reqs.filter((r) => !r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("blob:"));
  check("Constraints", "no third-party request at all (fonts self-hosted, no tracker)", all.length === 0, all.map((r) => r.url()).join(",").slice(0, 300));
  await browser.close();
}
{
  const { browser, page } = await open();
  await settle(page, 2500);
  await page.evaluate(() => scrollTo(0, 0));
  const seen = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(120);
    const f = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      if (e.tagName === "A" && e.getAttribute("href") === "#contenu" && window.__seenSkip) return null;
      if (e.getAttribute("href") === "#contenu") window.__seenSkip = true;
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      const fv = e.matches(":focus-visible");
      const outline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && s.outlineColor !== "rgba(0, 0, 0, 0)";
      const shadow = s.boxShadow !== "none";
      const dom = [...document.querySelectorAll("a,button,input,textarea,select,[tabindex]")];
      return { tag: e.tagName, id: e.id || e.getAttribute("href") || e.textContent.trim().slice(0, 20), fv, visible: outline || shadow, domIdx: dom.indexOf(e), top: r.top + scrollY, left: r.left };
    });
    if (f && seen.length && f.domIdx < seen.at(-1).domIdx) break; // focus wrapped around the document
    if (f) seen.push(f);
  }
  check("AC-11", "keyboard reaches interactive elements", seen.length >= 8, "count=" + seen.length);
  const bad = seen.filter((f) => !f.visible);
  check("AC-11", "every focused element has a visible focus style", bad.length === 0, JSON.stringify(bad.slice(0, 5)));
  const sk = seen[0];
  check("AC-11", "first tab stop is the skip link", /contenu/.test(sk?.id ?? ""), JSON.stringify(sk));
  const tops = seen.map((f) => f.top);
  const inversions = tops.filter((t, i) => i > 0 && t < tops[i - 1] - 400 && seen[i].domIdx > seen[i - 1].domIdx).length;
  check("AC-11", "tab order follows DOM and page order (no backwards jumps except nav/anchor)", seen.every((f, i) => i === 0 || f.domIdx >= seen[i - 1].domIdx) && inversions === 0, "uniqueFocused=" + new Set(seen.map((s) => s.id)).size);
  await browser.close();
}

// ---- EC-5 JS disabled
{
  const { browser, page } = await open({ javaScriptEnabled: false });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({
    h1: document.querySelector("h1")?.innerText,
    len: document.body.innerText.length,
    poster: getComputedStyle(document.querySelector(".poster")).visibility,
    loader: !!document.querySelector(".loading-screen") && getComputedStyle(document.querySelector(".loading-screen")).display !== "none",
    panels: [...document.querySelectorAll("[data-panel]")].map((p) => { const s = getComputedStyle(p); return s.visibility !== "hidden" && +s.opacity > 0.5; }),
  })).catch(async () => null);
  // javaScriptEnabled:false also blocks evaluate in some versions: fall back to HTML parse
  if (!r) {
    const html = await page.content();
    check("EC-5", "JS off: HTML has title, panels and poster", /<h1/.test(html) && /poster\.webp/.test(html) && (html.match(/data-panel=/g) ?? []).length === 4);
  } else {
    check("EC-5", "JS off: text, poster, loader hidden, 4 panels visible", !!r.h1 && r.len > 800 && r.poster === "visible" && !r.loader && r.panels.length === 4 && r.panels.every(Boolean), JSON.stringify(r));
  }
  await page.screenshot({ path: join(tmpdir(), "calibre-ec5.png"), fullPage: false });
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nSUMMARY ${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
