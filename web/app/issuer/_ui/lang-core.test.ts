import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// lang-core keeps module state, so each test loads a fresh copy under a faked browser.
function browser(opts: { languages?: string[]; saved?: string; search?: string }) {
  const store = new Map<string, string>(opts.saved ? [["ura_lang", opts.saved]] : []);
  const doc = { documentElement: { lang: "" } };
  vi.stubGlobal("window", { addEventListener: () => undefined });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("navigator", { languages: opts.languages ?? [], language: opts.languages?.[0] ?? "" });
  vi.stubGlobal("location", { search: opts.search ?? "" });
  vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  return { store, doc };
}
const load = async () => { vi.resetModules(); return import("./lang-core"); };

describe("lang-core (first visit and manual choice)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("first visit follows the browser: sq, en, de reads English, anything else English", async () => {
    for (const [langs, want] of [[["sq-AL", "en"], "sq"], [["en-US"], "en"], [["de-DE"], "en"], [["fr-FR", "sq"], "sq"], [["fr-FR"], "en"], [[], "en"]] as const) {
      const { doc } = browser({ languages: [...langs] });
      const core = await load();
      expect(core.getLang(), langs.join()).toBe(want);
      expect(doc.documentElement.lang).toBe(want);
    }
  });
  it("a saved choice beats the browser, and ?lang= beats both", async () => {
    browser({ languages: ["en-US"], saved: "sq" });
    expect((await load()).getLang()).toBe("sq");
    browser({ languages: ["en-US"], saved: "sq", search: "?lang=en" });
    expect((await load()).getLang()).toBe("en");
  });
  it("a manual choice is stored and sticks on the next visit", async () => {
    const { store } = browser({ languages: ["en-US"] });
    const core = await load();
    core.setLang("sq");
    expect(store.get("ura_lang")).toBe("sq");
    browser({ languages: ["en-US"], saved: store.get("ura_lang") });
    expect((await load()).getLang()).toBe("sq");
  });
});
