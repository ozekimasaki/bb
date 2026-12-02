import { describe, expect, it } from "vitest";
import { resolveUiLocale } from "./ui-locale.js";

describe("resolveUiLocale", () => {
  it("lets an explicit setting win over every environment signal", () => {
    expect(
      resolveUiLocale({
        explicit: "ja",
        acceptLanguage: "en-US",
        env: { BB_LANG: "en", LC_ALL: "en_US.UTF-8", LANG: "en_US.UTF-8" },
      }),
    ).toBe("ja");
    expect(
      resolveUiLocale({
        explicit: "en",
        acceptLanguage: "ja-JP",
        env: { BB_LANG: "ja", LC_ALL: "ja_JP.UTF-8", LANG: "ja_JP.UTF-8" },
      }),
    ).toBe("en");
  });

  it("follows BB_LANG before the other locale variables", () => {
    expect(
      resolveUiLocale({
        explicit: "auto",
        env: {
          BB_LANG: "ja",
          LC_ALL: "en_US.UTF-8",
          LC_MESSAGES: "en_US.UTF-8",
          LANG: "en_US.UTF-8",
        },
      }),
    ).toBe("ja");
    expect(
      resolveUiLocale({
        explicit: "auto",
        env: {
          BB_LANG: "en",
          LC_ALL: "ja_JP.UTF-8",
          LC_MESSAGES: "ja_JP.UTF-8",
          LANG: "ja_JP.UTF-8",
        },
      }),
    ).toBe("en");
  });

  it("falls back through LC_ALL, LC_MESSAGES, and LANG", () => {
    expect(
      resolveUiLocale({
        explicit: "auto",
        env: { LC_ALL: "ja_JP.UTF-8", LC_MESSAGES: "en_US.UTF-8" },
      }),
    ).toBe("ja");
    expect(
      resolveUiLocale({
        explicit: "auto",
        env: { LC_MESSAGES: "ja_JP.UTF-8", LANG: "en_US.UTF-8" },
      }),
    ).toBe("ja");
    expect(
      resolveUiLocale({
        explicit: "auto",
        env: { LANG: "ja_JP.UTF-8" },
      }),
    ).toBe("ja");
  });

  it("uses Accept-Language only when no environment variable decides", () => {
    expect(
      resolveUiLocale({
        explicit: "auto",
        acceptLanguage: "ja-JP,ja;q=0.9,en;q=0.8",
        env: {},
      }),
    ).toBe("ja");
    expect(
      resolveUiLocale({
        explicit: "auto",
        acceptLanguage: "en-US",
        env: { BB_LANG: "ja" },
      }),
    ).toBe("ja");
  });

  it("defaults to English", () => {
    expect(resolveUiLocale({ explicit: "auto", env: {} })).toBe("en");
  });
});
