import { describe, expect, it } from "vitest";
import {
  activeDolphinPlace,
  DOLPHIN_PLACES,
  getDolphinBreadcrumb,
  listDolphinFiles,
} from "./dolphin-files";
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
  it("has no files of its own at the root — Home's contents come from home-items.ts instead", () => {
    expect(listDolphinFiles(content).root).toEqual([]);
  });

  it("lists resume.pdf inside Documents", () => {
    expect(listDolphinFiles(content).documents).toEqual([
      { name: "resume.pdf", fileRef: { kind: "resume" } },
    ]);
  });

  it("has an empty Trash", () => {
    expect(listDolphinFiles(content).trash).toEqual([]);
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

describe("activeDolphinPlace", () => {
  it("is the place itself when viewing one", () => {
    for (const place of DOLPHIN_PLACES) {
      expect(activeDolphinPlace(place.folder)).toBe(place.folder);
    }
  });

  it("is the nearest ancestor place when viewing a folder that has no row of its own", () => {
    expect(activeDolphinPlace("projects")).toBe("documents");
    expect(activeDolphinPlace("experience")).toBe("documents");
  });
});

describe("getDolphinBreadcrumb", () => {
  it("is just Home at the root", () => {
    expect(getDolphinBreadcrumb("root")).toEqual(["root"]);
  });

  it("includes every ancestor down to the given folder", () => {
    expect(getDolphinBreadcrumb("projects")).toEqual(["root", "documents", "projects"]);
    expect(getDolphinBreadcrumb("trash")).toEqual(["root", "trash"]);
  });
});
