import { describe, expect, it } from "vitest";
import type { SiteContent } from "@/lib/content/types";
import {
  resolveActivePlace,
  resolveBreadcrumb,
  resolveFolderFiles,
  resolveHomeItems,
  resolveSubfolders,
} from "./contents";
import { EMPTY_FS_STATE, type FsState } from "./items";

const content: SiteContent = {
  about: { body: "" },
  resume: { body: "" },
  projects: [{ slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "" }],
  experience: [{ slug: "acme", role: "Role", organization: "Org", period: "2020", body: "" }],
};

function state(partial: Partial<FsState>): FsState {
  return { ...EMPTY_FS_STATE, ...partial };
}

describe("resolveFolderFiles", () => {
  it("lists a folder's baseline files when nothing has moved", () => {
    expect(resolveFolderFiles("documents", content, EMPTY_FS_STATE)).toEqual([
      { name: "resume.pdf", fileRef: { kind: "resume" } },
    ]);
    expect(resolveFolderFiles("projects", content, EMPTY_FS_STATE)).toEqual([
      { name: "alpha.md", fileRef: { kind: "project", slug: "alpha" } },
    ]);
  });

  it("pulls a moved-in file into its new folder and out of the old one", () => {
    const moved = state({ movedIds: { "file:resume": "projects" } });
    expect(resolveFolderFiles("documents", content, moved)).toEqual([]);
    expect(resolveFolderFiles("projects", content, moved).map((f) => f.name).sort()).toEqual(
      ["alpha.md", "resume.pdf"].sort(),
    );
  });

  it("omits files that are gone", () => {
    expect(resolveFolderFiles("documents", content, state({ trashedIds: ["file:resume"] }))).toEqual([]);
  });
});

describe("resolveSubfolders", () => {
  it("lists the static children of a folder when nothing moved", () => {
    expect(resolveSubfolders("root", EMPTY_FS_STATE).sort()).toEqual(["documents", "trash"].sort());
    expect(resolveSubfolders("documents", EMPTY_FS_STATE).sort()).toEqual(
      ["experience", "projects"].sort(),
    );
  });

  it("re-parents a moved folder under its new parent", () => {
    const moved = state({ movedIds: { "folder:projects": "experience" } });
    expect(resolveSubfolders("documents", moved)).toEqual(["experience"]);
    expect(resolveSubfolders("experience", moved)).toEqual(["projects"]);
  });

  it("omits a trashed folder", () => {
    expect(resolveSubfolders("documents", state({ trashedIds: ["folder:projects"] }))).toEqual([
      "experience",
    ]);
  });
});

describe("resolveBreadcrumb / resolveActivePlace", () => {
  it("walks the static tree when nothing moved", () => {
    expect(resolveBreadcrumb("projects", EMPTY_FS_STATE)).toEqual(["root", "documents", "projects"]);
    expect(resolveActivePlace("projects", EMPTY_FS_STATE)).toBe("documents");
  });

  it("follows a moved folder's new ancestry, not its stale one", () => {
    // experience moved under projects: its trail now runs through projects.
    const moved = state({ movedIds: { "folder:experience": "projects" } });
    expect(resolveBreadcrumb("experience", moved)).toEqual([
      "root",
      "documents",
      "projects",
      "experience",
    ]);
  });

  it("re-points the active Place when a folder moves out to Home", () => {
    const moved = state({ movedIds: { "folder:projects": "root" } });
    expect(resolveBreadcrumb("projects", moved)).toEqual(["root", "projects"]);
    expect(resolveActivePlace("projects", moved)).toBe("root");
  });
});

describe("resolveHomeItems", () => {
  it("returns the baseline Home items (text files + konsole) when nothing moved", () => {
    expect(resolveHomeItems(content, EMPTY_FS_STATE)).toEqual([
      { kind: "file", name: "kali.txt", fileRef: { kind: "text-file", filename: "kali.txt" } },
      { kind: "file", name: "romhenri.txt", fileRef: { kind: "text-file", filename: "romhenri.txt" } },
      { kind: "konsole", name: "kali.konsole", command: "cat kali.txt" },
    ]);
  });

  it("drops a Home text file that was moved out", () => {
    const moved = state({ movedIds: { "file:text:kali.txt": "documents" } });
    const names = resolveHomeItems(content, moved).map((item) => item.name);
    expect(names).not.toContain("kali.txt");
    expect(names).toContain("romhenri.txt");
  });

  it("adds a file that was moved into Home", () => {
    const moved = state({ movedIds: { "file:project:alpha": "root" } });
    const items = resolveHomeItems(content, moved);
    expect(items).toContainEqual({
      kind: "file",
      name: "alpha.md",
      fileRef: { kind: "project", slug: "alpha" },
    });
  });
});
