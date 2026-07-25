import { describe, expect, it } from "vitest";
import { EMPTY_FS_STATE, type FsState } from "./items";
import { canMoveInto, isMovable, itemCurrentFolder, moveDestinations } from "./move";

function state(partial: Partial<FsState>): FsState {
  return { ...EMPTY_FS_STATE, ...partial };
}

describe("isMovable", () => {
  it("treats every file as movable", () => {
    expect(isMovable("file:resume")).toBe(true);
    expect(isMovable("file:project:alpha")).toBe(true);
    expect(isMovable("file:text:kali.txt")).toBe(true);
  });

  it("allows content-leaf folders but locks Home/Documents/Trash", () => {
    expect(isMovable("folder:projects")).toBe(true);
    expect(isMovable("folder:experience")).toBe(true);
    expect(isMovable("folder:documents")).toBe(false);
    expect(isMovable("folder:trash")).toBe(false);
  });

  it("never moves desktop shortcuts or the konsole launcher", () => {
    expect(isMovable("desktop:home")).toBe(false);
    expect(isMovable("desktop:kali-konsole")).toBe(false);
  });
});

describe("itemCurrentFolder", () => {
  it("reports the baseline folder when there is no override", () => {
    expect(itemCurrentFolder("file:resume", EMPTY_FS_STATE)).toBe("documents");
    expect(itemCurrentFolder("file:project:alpha", EMPTY_FS_STATE)).toBe("projects");
    expect(itemCurrentFolder("file:text:kali.txt", EMPTY_FS_STATE)).toBe("root");
    expect(itemCurrentFolder("folder:projects", EMPTY_FS_STATE)).toBe("documents");
  });

  it("reports the override folder once an item has been moved", () => {
    expect(itemCurrentFolder("file:resume", state({ movedIds: { "file:resume": "root" } }))).toBe("root");
  });
});

describe("canMoveInto", () => {
  it("rejects Trash as a destination — that is Move-to-Trash's job", () => {
    expect(canMoveInto("file:resume", "trash", EMPTY_FS_STATE)).toBe(false);
  });

  it("rejects moving a locked folder or a non-movable item", () => {
    expect(canMoveInto("folder:documents", "projects", EMPTY_FS_STATE)).toBe(false);
    expect(canMoveInto("desktop:kali-konsole", "documents", EMPTY_FS_STATE)).toBe(false);
  });

  it("rejects a destination folder that is trashed", () => {
    expect(canMoveInto("file:resume", "projects", state({ trashedIds: ["folder:projects"] }))).toBe(false);
  });

  it("rejects moving a folder into itself", () => {
    expect(canMoveInto("folder:projects", "projects", EMPTY_FS_STATE)).toBe(false);
  });

  it("rejects moving a folder into its own descendant (cycle guard)", () => {
    // experience currently sits under documents; move projects under experience,
    // then experience can no longer move back into projects.
    const nested = state({ movedIds: { "folder:experience": "projects" } });
    expect(canMoveInto("folder:projects", "experience", nested)).toBe(false);
  });

  it("allows a plain relocation into a visible folder", () => {
    expect(canMoveInto("file:resume", "projects", EMPTY_FS_STATE)).toBe(true);
    expect(canMoveInto("folder:projects", "experience", EMPTY_FS_STATE)).toBe(true);
  });
});

describe("moveDestinations", () => {
  it("offers every visible folder except Trash and the item's current folder", () => {
    // resume lives in documents → offer root, projects, experience (not documents, not trash).
    expect(moveDestinations("file:resume", EMPTY_FS_STATE).sort()).toEqual(
      ["experience", "projects", "root"].sort(),
    );
  });

  it("excludes a folder's own subtree", () => {
    // projects has no subfolders, so it may go anywhere but documents (its
    // current folder), trash, and itself.
    expect(moveDestinations("folder:projects", EMPTY_FS_STATE).sort()).toEqual(
      ["experience", "root"].sort(),
    );
  });

  it("drops trashed folders from the offered destinations", () => {
    expect(moveDestinations("file:resume", state({ trashedIds: ["folder:projects"] })).sort()).toEqual(
      ["experience", "root"].sort(),
    );
  });
});
