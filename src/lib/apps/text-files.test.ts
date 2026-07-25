import { describe, expect, it } from "vitest";
import { KALI_BANNER_LINES } from "./kali-banner";
import { ROMHENRI_BANNER_LINES } from "./romhenri-banner";
import { resolveTextFile } from "./text-files";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "Line one\nLine two" },
  resume: { body: "Resume line" },
  projects: [],
  experience: [],
};

describe("resolveTextFile", () => {
  it("reads about.txt and resume.txt from the site's CMS content", () => {
    expect(resolveTextFile("about.txt", content)).toEqual(["Line one", "Line two"]);
    expect(resolveTextFile("resume.txt", content)).toEqual(["Resume line"]);
  });

  it("reads kali.txt and romhenri.txt as fixed files", () => {
    expect(resolveTextFile("kali.txt", content)).toEqual(KALI_BANNER_LINES);
    expect(resolveTextFile("romhenri.txt", content)).toEqual(ROMHENRI_BANNER_LINES);
  });

  it("returns null for a name that isn't a real file", () => {
    expect(resolveTextFile("nope.txt", content)).toBeNull();
  });
});
