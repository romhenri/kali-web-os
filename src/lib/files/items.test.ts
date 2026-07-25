import { describe, expect, it } from "vitest";
import {
  EMPTY_FS_STATE,
  fileItemIdForRef,
  folderItemId,
  fsItemParent,
  homeItemId,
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
    expect(fileItemIdForRef({ kind: "text-file", filename: "kali.txt" })).toBe("file:text:kali.txt");
  });
});

describe("homeItemId", () => {
  it("maps a file item through fileItemIdForRef", () => {
    expect(
      homeItemId({ kind: "file", name: "kali.txt", fileRef: { kind: "text-file", filename: "kali.txt" } }),
    ).toBe("file:text:kali.txt");
  });

  it("maps the kali.konsole launcher to its fixed desktop item id", () => {
    expect(homeItemId({ kind: "konsole", name: "kali.konsole", command: "cat kali.txt" })).toBe(
      "desktop:kali-konsole",
    );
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

  it("text files at the root have no parent — root (Home) has no FolderItemId", () => {
    expect(fsItemParent("file:text:kali.txt")).toBeNull();
  });

  it("desktop shortcuts have no parent", () => {
    expect(fsItemParent("desktop:home")).toBeNull();
    expect(fsItemParent("desktop:kali-konsole")).toBeNull();
  });

  it("returns the override folder's item id when an item has been moved", () => {
    expect(fsItemParent("file:resume", state({ movedIds: { "file:resume": "projects" } }))).toBe(
      "folder:projects",
    );
  });

  it("returns null when an item is moved to root — Home has no FolderItemId", () => {
    expect(
      fsItemParent("file:project:alpha", state({ movedIds: { "file:project:alpha": "root" } })),
    ).toBeNull();
  });

  it("re-parents a moved folder under its override, not its static tree parent", () => {
    expect(fsItemParent("folder:experience", state({ movedIds: { "folder:experience": "projects" } }))).toBe(
      "folder:projects",
    );
  });

  it("falls back to the static tree when there is no override or no state", () => {
    expect(fsItemParent("file:resume")).toBe("folder:documents");
    expect(fsItemParent("file:resume", EMPTY_FS_STATE)).toBe("folder:documents");
  });
});

describe("isFsItemGone through moves", () => {
  it("an item moved into a trashed folder is gone", () => {
    const moved = state({ trashedIds: ["folder:projects"], movedIds: { "file:resume": "projects" } });
    expect(isFsItemGone("file:resume", moved)).toBe(true);
  });

  it("an item moved out of a trashed folder is present again", () => {
    const moved = state({ trashedIds: ["folder:documents"], movedIds: { "file:resume": "root" } });
    expect(isFsItemGone("file:resume", moved)).toBe(false);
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
      state({ trashedIds: ["file:project:alpha", "file:text:kali.txt", "folder:documents"] }),
    );
    expect(entries).toEqual([
      { id: "file:project:alpha", label: "alpha.md", icon: "kate" },
      { id: "file:text:kali.txt", label: "kali.txt", icon: "text-file" },
      { id: "folder:documents", label: "Documents", icon: "documents" },
    ]);
  });

  it("labels and icons a trashed root text file with the generic file icon", () => {
    const entries = listTrashEntries(state({ trashedIds: ["file:text:kali.txt"] }));
    expect(entries).toEqual([{ id: "file:text:kali.txt", label: "kali.txt", icon: "text-file" }]);
  });

  it("labels and icons the kali.konsole shortcut with the terminal icon", () => {
    const entries = listTrashEntries(state({ trashedIds: ["desktop:kali-konsole"] }));
    expect(entries).toEqual([{ id: "desktop:kali-konsole", label: "kali.konsole", icon: "terminal" }]);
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
