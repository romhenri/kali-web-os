import { describe, expect, it } from "vitest";
import { resolveLeafpadFile } from "./leafpad-file";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "About body" },
  resume: { body: "Resume body" },
  projects: [{ slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "Alpha body" }],
  experience: [
    { slug: "role-one", role: "Role One", organization: "Org", period: "2020", body: "Role body" },
  ],
};

describe("resolveLeafpadFile", () => {
  it("resolves the about file", () => {
    expect(resolveLeafpadFile(content, { kind: "about" })).toEqual({
      filename: "about.md",
      body: "About body",
    });
  });

  it("resolves the resume file", () => {
    expect(resolveLeafpadFile(content, { kind: "resume" })).toEqual({
      filename: "resume.md",
      body: "Resume body",
    });
  });

  it("resolves an existing project by slug", () => {
    expect(resolveLeafpadFile(content, { kind: "project", slug: "alpha" })).toEqual({
      filename: "projects/alpha.md",
      body: "Alpha body",
    });
  });

  it("resolves an existing experience entry by slug", () => {
    expect(resolveLeafpadFile(content, { kind: "experience", slug: "role-one" })).toEqual({
      filename: "experience/role-one.md",
      body: "Role body",
    });
  });

  it("falls back gracefully for an unknown project slug", () => {
    expect(resolveLeafpadFile(content, { kind: "project", slug: "missing" })).toEqual({
      filename: "projects/missing.md",
      body: "File not found.",
    });
  });

  it("resolves a static text file by filename, joining its lines with newlines", () => {
    const resolved = resolveLeafpadFile(content, { kind: "text-file", filename: "kali.txt" });
    expect(resolved.filename).toBe("kali.txt");
    expect(resolved.body.split("\n").length).toBeGreaterThan(1);
  });

  it("falls back gracefully for an unknown text file", () => {
    expect(resolveLeafpadFile(content, { kind: "text-file", filename: "nope.txt" })).toEqual({
      filename: "nope.txt",
      body: "File not found.",
    });
  });
});
