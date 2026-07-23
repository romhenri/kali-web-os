import { describe, expect, it } from "vitest";
import { resolveKateFile } from "./kate-file";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "About body" },
  resume: { body: "Resume body" },
  projects: [{ slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "Alpha body" }],
  experience: [
    { slug: "role-one", role: "Role One", organization: "Org", period: "2020", body: "Role body" },
  ],
};

describe("resolveKateFile", () => {
  it("resolves the about file", () => {
    expect(resolveKateFile(content, { kind: "about" })).toEqual({
      filename: "about.md",
      body: "About body",
    });
  });

  it("resolves the resume file", () => {
    expect(resolveKateFile(content, { kind: "resume" })).toEqual({
      filename: "resume.md",
      body: "Resume body",
    });
  });

  it("resolves an existing project by slug", () => {
    expect(resolveKateFile(content, { kind: "project", slug: "alpha" })).toEqual({
      filename: "projects/alpha.md",
      body: "Alpha body",
    });
  });

  it("resolves an existing experience entry by slug", () => {
    expect(resolveKateFile(content, { kind: "experience", slug: "role-one" })).toEqual({
      filename: "experience/role-one.md",
      body: "Role body",
    });
  });

  it("falls back gracefully for an unknown project slug", () => {
    expect(resolveKateFile(content, { kind: "project", slug: "missing" })).toEqual({
      filename: "projects/missing.md",
      body: "File not found.",
    });
  });
});
