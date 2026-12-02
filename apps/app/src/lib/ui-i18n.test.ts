import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveInitialUiLocale, UI_LOCALE_STORAGE_KEY } from "./ui-i18n";

interface StubLocaleEnvironment {
  browser?: string;
  explicit?: string;
  injected?: string;
  query?: string;
  stored?: string;
}

function stubLocaleEnvironment({
  browser,
  explicit,
  injected,
  query,
  stored,
}: StubLocaleEnvironment): void {
  vi.stubGlobal("window", {
    location: { search: query === undefined ? "" : `?lang=${query}` },
    __BB_UI_LOCALE__: explicit,
    __BB_LOCALE__: injected,
  });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) =>
      key === UI_LOCALE_STORAGE_KEY ? (stored ?? null) : null,
  });
  vi.stubGlobal("navigator", {
    languages: browser === undefined ? [] : [browser],
  });
}

describe("resolveInitialUiLocale", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("prefers the lang query parameter for previews", () => {
    stubLocaleEnvironment({
      query: "ja",
      explicit: "en",
      injected: "en",
      stored: "en",
      browser: "en-US",
    });
    expect(resolveInitialUiLocale()).toBe("ja");
  });

  it("prefers the explicit setting over the environment and stored values", () => {
    stubLocaleEnvironment({
      explicit: "ja",
      injected: "en",
      stored: "en",
      browser: "en-US",
    });
    expect(resolveInitialUiLocale()).toBe("ja");
  });

  it("uses the server-resolved locale before stored and browser values", () => {
    stubLocaleEnvironment({ injected: "ja", stored: "en", browser: "en-US" });
    expect(resolveInitialUiLocale()).toBe("ja");
  });

  it("falls back to the stored value and then the browser language", () => {
    stubLocaleEnvironment({ stored: "ja", browser: "en-US" });
    expect(resolveInitialUiLocale()).toBe("ja");

    stubLocaleEnvironment({ browser: "ja-JP" });
    expect(resolveInitialUiLocale()).toBe("ja");
  });

  it("defaults to English", () => {
    stubLocaleEnvironment({ browser: "fr-FR" });
    expect(resolveInitialUiLocale()).toBe("en");
  });
});
