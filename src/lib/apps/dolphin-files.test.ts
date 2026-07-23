import { describe, expect, it } from "vitest";
import { listDolphinFiles } from "./dolphin-files";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "" },
  resume: { body: "" },
  projects: [{ slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "" }],
  experience: [
    { slug: "role-one", role: "Role One", organization: "Org", period: "2020", body: "" },
  ],
};

describe("listDolphinFiles", () => {
  it("lists resume.pdf at the root", () => {
    expect(listDolphinFiles(content).root).toEqual([
      { name: "resume.pdf", fileRef: { kind: "resume" } },
    ]);
  });

  it("lists one file per project, referencing it by slug", () => {
    expect(listDolphinFiles(content).projects).toEqual([
      { name: "alpha.md", fileRef: { kind: "project", slug: "alpha" } },
    ]);
  });

  it("lists one file per experience entry, referencing it by slug", () => {
    expect(listDolphinFiles(content).experience).toEqual([
      { name: "role-one.md", fileRef: { kind: "experience", slug: "role-one" } },
    ]);
  });
});
