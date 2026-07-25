import { describe, expect, it } from "vitest";
import {
  isSameKateFile,
  KATE_FOLDERS,
  kateFolderOf,
  listKateDocuments,
  resolveKateFile,
  resolveKateFileRef,
} from "./kate-file";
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

  it("resolves a static text file by filename, joining its lines with newlines", () => {
    const resolved = resolveKateFile(content, { kind: "text-file", filename: "kali.txt" });
    expect(resolved.filename).toBe("kali.txt");
    expect(resolved.body.split("\n").length).toBeGreaterThan(1);
  });

  it("falls back gracefully for an unknown text file", () => {
    expect(resolveKateFile(content, { kind: "text-file", filename: "nope.txt" })).toEqual({
      filename: "nope.txt",
      body: "File not found.",
    });
  });
});

describe("resolveKateFileRef", () => {
  it("resolves about/resume by either extension to their own ref kinds", () => {
    expect(resolveKateFileRef("about.txt", content)).toEqual({ kind: "about" });
    expect(resolveKateFileRef("about.md", content)).toEqual({ kind: "about" });
    expect(resolveKateFileRef("resume.txt", content)).toEqual({ kind: "resume" });
    expect(resolveKateFileRef("resume.md", content)).toEqual({ kind: "resume" });
  });

  it("resolves an existing project/experience markdown path", () => {
    expect(resolveKateFileRef("projects/alpha.md", content)).toEqual({
      kind: "project",
      slug: "alpha",
    });
    expect(resolveKateFileRef("experience/role-one.md", content)).toEqual({
      kind: "experience",
      slug: "role-one",
    });
  });

  it("resolves a static text file to a text-file ref", () => {
    expect(resolveKateFileRef("kali.txt", content)).toEqual({
      kind: "text-file",
      filename: "kali.txt",
    });
  });

  it("returns null for unknown files and non-existent slugs", () => {
    expect(resolveKateFileRef("nope.md", content)).toBeNull();
    expect(resolveKateFileRef("projects/missing.md", content)).toBeNull();
    expect(resolveKateFileRef("experience/missing.md", content)).toBeNull();
  });

  it("round-trips with resolveKateFile for every listed document", () => {
    for (const folder of KATE_FOLDERS) {
      for (const document of listKateDocuments(content, folder)) {
        const { filename } = resolveKateFile(content, document.ref);
        expect(resolveKateFileRef(filename, content)).toEqual(document.ref);
      }
    }
  });
});

describe("isSameKateFile", () => {
  it("matches refs of the same kind pointing at the same entry", () => {
    expect(isSameKateFile({ kind: "about" }, { kind: "about" })).toBe(true);
    expect(
      isSameKateFile({ kind: "project", slug: "alpha" }, { kind: "project", slug: "alpha" }),
    ).toBe(true);
    expect(
      isSameKateFile(
        { kind: "text-file", filename: "kali.txt" },
        { kind: "text-file", filename: "kali.txt" },
      ),
    ).toBe(true);
  });

  it("separates different kinds, slugs, and filenames", () => {
    expect(isSameKateFile({ kind: "about" }, { kind: "resume" })).toBe(false);
    expect(
      isSameKateFile({ kind: "project", slug: "alpha" }, { kind: "project", slug: "beta" }),
    ).toBe(false);
    expect(
      isSameKateFile({ kind: "project", slug: "alpha" }, { kind: "experience", slug: "alpha" }),
    ).toBe(false);
    expect(
      isSameKateFile(
        { kind: "text-file", filename: "kali.txt" },
        { kind: "text-file", filename: "romhenri.txt" },
      ),
    ).toBe(false);
  });
});

describe("kateFolderOf", () => {
  it("places each document in the folder Dolphin lists it in", () => {
    expect(kateFolderOf({ kind: "resume" })).toBe("documents");
    expect(kateFolderOf({ kind: "project", slug: "alpha" })).toBe("projects");
    expect(kateFolderOf({ kind: "experience", slug: "role-one" })).toBe("experience");
    expect(kateFolderOf({ kind: "text-file", filename: "kali.txt" })).toBe("root");
  });

  it("counts about.md — which has no file on disk — as living in Home", () => {
    expect(kateFolderOf({ kind: "about" })).toBe("root");
  });

  it("never returns a folder Kate cannot be opened on", () => {
    for (const file of [
      { kind: "about" },
      { kind: "resume" },
      { kind: "project", slug: "alpha" },
      { kind: "experience", slug: "role-one" },
      { kind: "text-file", filename: "kali.txt" },
    ] as const) {
      expect(KATE_FOLDERS).toContain(kateFolderOf(file));
    }
  });
});

describe("listKateDocuments", () => {
  it("lists about.md then the files that live in Home", () => {
    expect(listKateDocuments(content, "root").map((document) => document.name)).toEqual([
      "about.md",
      "kali.txt",
      "romhenri.txt",
    ]);
  });

  it("lists only the documents of the folder it is given", () => {
    expect(listKateDocuments(content, "documents")).toEqual([
      { name: "resume.md", ref: { kind: "resume" } },
    ]);
    expect(listKateDocuments(content, "projects")).toEqual([
      { name: "alpha.md", ref: { kind: "project", slug: "alpha" } },
    ]);
    expect(listKateDocuments(content, "experience")).toEqual([
      { name: "role-one.md", ref: { kind: "experience", slug: "role-one" } },
    ]);
  });

  it("lists every document under the folder kateFolderOf assigns it", () => {
    for (const folder of KATE_FOLDERS) {
      for (const document of listKateDocuments(content, folder)) {
        expect(kateFolderOf(document.ref)).toBe(folder);
      }
    }
  });

  it("names every row exactly as resolveKateFile names the file it opens", () => {
    for (const folder of KATE_FOLDERS) {
      for (const document of listKateDocuments(content, folder)) {
        const { filename } = resolveKateFile(content, document.ref);
        expect(document.name).toBe(filename.split("/").at(-1));
      }
    }
  });
});
