import { describe, expect, it } from "vitest";
import {
  FIREFOX_TABS,
  buildTranslateUrl,
  parseTranslateResponse,
  type FirefoxTab,
} from "./firefox";

describe("FIREFOX_TABS", () => {
  const tabs = FIREFOX_TABS;

  it("is exactly the four functional tabs, in order", () => {
    expect(tabs.map((t) => t.label)).toEqual([
      "YouTube",
      "Wikipedia",
      "OpenStreetMap",
      "Translate",
    ]);
  });

  it("carries no non-functional link tabs (GitHub/LinkedIn/projects removed)", () => {
    expect(tabs.some((t) => t.kind !== "embed" && t.kind !== "translator")).toBe(false);
  });

  it("embeds the YouTube video via the /embed path, not the watch URL", () => {
    const youtube = tabs.find((t) => t.label === "YouTube") as Extract<
      FirefoxTab,
      { kind: "embed" }
    >;
    expect(youtube.kind).toBe("embed");
    expect(youtube.embedUrl).toContain("youtube.com/embed/");
    expect(youtube.url).toContain("watch?v=");
  });

  it("points OpenStreetMap at the embed export with a São Paulo marker", () => {
    const osm = tabs.find((t) => t.label === "OpenStreetMap") as Extract<
      FirefoxTab,
      { kind: "embed" }
    >;
    expect(osm.embedUrl).toContain("openstreetmap.org/export/embed.html");
    expect(osm.embedUrl).toContain("marker=-23.5505,-46.6333");
  });

  it("marks the translator as its own kind, not an iframe embed", () => {
    const translate = tabs.find((t) => t.label === "Translate");
    expect(translate?.kind).toBe("translator");
  });

  it("letterboxes YouTube (video) but lets the page/map embeds fill", () => {
    const layoutOf = (label: string) => {
      const tab = tabs.find((t) => t.label === label);
      return tab?.kind === "embed" ? tab.layout : undefined;
    };
    expect(layoutOf("YouTube")).toBe("video");
    expect(layoutOf("Wikipedia")).toBe("fill");
    expect(layoutOf("OpenStreetMap")).toBe("fill");
  });
});

describe("buildTranslateUrl", () => {
  it("builds a keyless MyMemory GET with an encoded langpair", () => {
    const url = buildTranslateUrl("hello world", "en", "pt");
    expect(url).toBe(
      "https://api.mymemory.translated.net/get?q=hello%20world&langpair=en%7Cpt",
    );
  });
});

describe("parseTranslateResponse", () => {
  it("returns the translated text on a 200 status", () => {
    expect(
      parseTranslateResponse({
        responseStatus: 200,
        responseData: { translatedText: "olá mundo" },
      }),
    ).toBe("olá mundo");
  });

  it("throws with the provided detail on a non-200 status", () => {
    expect(() =>
      parseTranslateResponse({
        responseStatus: 403,
        responseDetails: "INVALID LANGUAGE PAIR",
      }),
    ).toThrow("INVALID LANGUAGE PAIR");
  });

  it("throws when the payload has no translated text", () => {
    expect(() =>
      parseTranslateResponse({ responseStatus: 200, responseData: {} }),
    ).toThrow("no text");
  });
});
