import { describe, expect, it } from "vitest";
import {
  EMPTY_FS_STATE,
  fileItemIdForRef,
  folderItemId,
  fsItemParent,
  isFsItemGone,
  isFolderVisible,
  listTrashEntries,
  nearestVisibleFolder,
  type FsState,
} from "./items";

function state(partial: Partial<FsState>): FsState {
  return { ...EMPTY_FS_STATE, ...partial };
}

describe("folderItemId", () => {
  it("maps every non-root Dolphin folder to its item id and root to null", () => {
    expect(folderItemId("root")).toBeNull();
    expect(folderItemId("documents")).toBe("folder:documents");
    expect(folderItemId("trash")).toBe("folder:trash");
    expect(folderItemId("projects")).toBe("folder:projects");
    expect(folderItemId("experience")).toBe("folder:experience");
  });
});

describe("fileItemIdForRef", () => {
  it("maps every Dolphin-listable Kate file ref to its item id", () => {
    expect(fileItemIdForRef({ kind: "resume" })).toBe("file:resume");
    expect(fileItemIdForRef({ kind: "project", slug: "alpha" })).toBe("file:project:alpha");
    expect(fileItemIdForRef({ kind: "experience", slug: "acme" })).toBe("file:experience:acme");
  });
});

describe("fsItemParent", () => {
  it("derives folder parents from the Dolphin tree (root parents are null)", () => {
    expect(fsItemParent("folder:documents")).toBeNull();
    expect(fsItemParent("folder:trash")).toBeNull();
    expect(fsItemParent("folder:projects")).toBe("folder:documents");
    expect(fsItemParent("folder:experience")).toBe("folder:documents");
  });

  it("parents files under the folder that lists them", () => {
    expect(fsItemParent("file:resume")).toBe("folder:documents");
    expect(fsItemParent("file:project:alpha")).toBe("folder:projects");
    expect(fsItemParent("file:experience:acme")).toBe("folder:experience");
  });

  it("desktop shortcuts have no parent", () => {
    expect(fsItemParent("desktop:home")).toBeNull();
    expect(fsItemParent("desktop:kali-txt")).toBeNull();
  });
});

describe("isFsItemGone", () => {
  it("reports untouched items as present", () => {
    expect(isFsItemGone("file:resume", EMPTY_FS_STATE)).toBe(false);
  });

  it("reports trashed and destroyed items as gone", () => {
    expect(isFsItemGone("file:resume", state({ trashedIds: ["file:resume"] }))).toBe(true);
    expect(isFsItemGone("file:resume", state({ destroyedIds: ["file:resume"] }))).toBe(true);
  });

  it("an item is gone when any ancestor folder is gone", () => {
    const trashedDocuments = state({ trashedIds: ["folder:documents"] });
    expect(isFsItemGone("file:project:alpha", trashedDocuments)).toBe(true);
    expect(isFsItemGone("folder:projects", trashedDocuments)).toBe(true);
    expect(isFsItemGone("folder:trash", trashedDocuments)).toBe(false);
  });

  it("deleting a folder does not affect the desktop shortcut of the same name", () => {
    expect(isFsItemGone("desktop:documents", state({ trashedIds: ["folder:documents"] }))).toBe(false);
  });
});

describe("isFolderVisible / nearestVisibleFolder", () => {
  it("root is always visible", () => {
    expect(isFolderVisible("root", state({ destroyedIds: ["folder:documents", "folder:trash"] }))).toBe(
      true,
    );
  });

  it("walks up to the closest surviving ancestor", () => {
    const gone = state({ trashedIds: ["folder:documents"] });
    expect(nearestVisibleFolder("projects", gone)).toBe("root");
    expect(nearestVisibleFolder("trash", gone)).toBe("trash");
    expect(nearestVisibleFolder("documents", EMPTY_FS_STATE)).toBe("documents");
  });
});

describe("listTrashEntries", () => {
  it("lists trashed items in deletion order with labels and icons", () => {
    const entries = listTrashEntries(
      state({ trashedIds: ["file:project:alpha", "desktop:kali-txt", "folder:documents"] }),
    );
    expect(entries).toEqual([
      { id: "file:project:alpha", label: "alpha.md", icon: "kate" },
      { id: "desktop:kali-txt", label: "kali.txt", icon: "terminal" },
      { id: "folder:documents", label: "Documents", icon: "documents" },
    ]);
  });

  it("does not list destroyed items", () => {
    expect(listTrashEntries(state({ destroyedIds: ["file:resume"] }))).toEqual([]);
  });

  it("drops entries whose containing folder was destroyed — restoring them could never bring them back", () => {
    const entries = listTrashEntries(
      state({ trashedIds: ["file:project:alpha", "file:resume"], destroyedIds: ["folder:projects"] }),
    );
    expect(entries.map((entry) => entry.id)).toEqual(["file:resume"]);
  });

  it("keeps entries whose containing folder is merely trashed — restoring the folder revives them", () => {
    const entries = listTrashEntries(
      state({ trashedIds: ["folder:projects", "file:project:alpha"] }),
    );
    expect(entries.map((entry) => entry.id)).toEqual(["folder:projects", "file:project:alpha"]);
  });
});
