import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(__dirname, "..");
// Em dash, en dash, horizontal bar, minus-like dashes, and any pictographic symbol / emoji.
const DASHES = /[‒–—―⸺⸻﹘﹣－]/;
const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Presentation}✨️‍]/u;
const HTML_ENT = /&(mdash|ndash|horbar);|&#(8211|8212|8213|x2013|x2014|x2015);/i;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const sourceFiles = ["src", "public"]
  .flatMap((d) => walk(join(ROOT, d)))
  .filter((f) => /\.(ts|tsx|css|svg|html|json|md|txt)$/.test(f))
  .filter((f) => !/\.test\.tsx?$/.test(f));

describe("AC-13: displayed copy has no em dash, en dash or emoji (source scan)", () => {
  it("scans a non-trivial set of source files", () => {
    expect(sourceFiles.length).toBeGreaterThan(15);
  });
  for (const f of sourceFiles) {
    const rel = f.replace(ROOT + "/", "");
    it(`AC-13 source ${rel}`, () => {
      const txt = readFileSync(f, "utf8");
      expect(txt, "dash").not.toMatch(DASHES);
      expect(txt, "emoji").not.toMatch(EMOJI);
      expect(txt, "html entity dash").not.toMatch(HTML_ENT);
    });
  }
  it("AC-13 / BR-3: no sparkle icon wording in source", () => {
    sourceFiles.forEach((f) => expect(readFileSync(f, "utf8"), f).not.toMatch(/sparkle/i));
  });
});

describe("AC-13: rendered text of every section (jsdom render)", () => {
  it("renders all sections, nav, footer and has no forbidden characters", async () => {
    const React = await import("react");
    const { render, cleanup } = await import("@testing-library/react");
    const mods = await Promise.all([
      import("@/components/sections/Hero"),
      import("@/components/sections/Precision"),
      import("@/components/sections/Anatomy"),
      import("@/components/sections/Material"),
      import("@/components/sections/Workshop"),
      import("@/components/sections/Contact"),
      import("@/components/Footer"),
      import("@/components/Nav"),
      import("@/components/LoadingScreen"),
    ]);
    const comps = [
      mods[0].Hero, mods[1].Precision, mods[2].Anatomy, mods[3].Material, mods[4].Workshop,
      mods[5].Contact, mods[6].Footer, mods[7].Nav, mods[8].LoadingScreen,
    ];
    let allText = "";
    let allHtml = "";
    for (const C of comps) {
      const { container } = render(React.createElement(C as React.ComponentType));
      allText += " " + (container.textContent ?? "");
      allHtml += " " + container.innerHTML;
      cleanup();
    }
    expect(allText.length).toBeGreaterThan(500);
    expect(allText).not.toMatch(DASHES);
    expect(allText).not.toMatch(EMOJI);
    // alt text and aria labels are displayed to assistive tech: scan attributes too
    expect(allHtml).not.toMatch(DASHES);
    expect(allHtml).not.toMatch(EMOJI);
  });
});
