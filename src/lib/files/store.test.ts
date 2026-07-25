import { beforeEach, describe, expect, it } from "vitest";
import { FILES_STORAGE_KEY, useFilesStore } from "./store";

beforeEach(() => {
  window.localStorage.clear();
  useFilesStore.persist.clearStorage();
  useFilesStore.setState({ trashedIds: [], destroyedIds: [] });
});

describe("useFilesStore", () => {
  it("starts with nothing trashed or destroyed", () => {
    expect(useFilesStore.getState().trashedIds).toEqual([]);
    expect(useFilesStore.getState().destroyedIds).toEqual([]);
  });

  it("moveToTrash appends items in deletion order, skipping ones already gone", () => {
    useFilesStore.getState().moveToTrash(["file:resume", "desktop:kali-konsole"]);
    useFilesStore.getState().moveToTrash(["file:resume", "folder:projects"]);
    expect(useFilesStore.getState().trashedIds).toEqual([
      "file:resume",
      "desktop:kali-konsole",
      "folder:projects",
    ]);
  });

  it("restore pulls items back out of the trash", () => {
    useFilesStore.getState().moveToTrash(["file:resume", "desktop:kali-konsole"]);
    useFilesStore.getState().restore(["file:resume"]);
    expect(useFilesStore.getState().trashedIds).toEqual(["desktop:kali-konsole"]);
  });

  it("emptyTrash destroys everything currently trashed", () => {
    useFilesStore.getState().moveToTrash(["file:resume", "desktop:kali-konsole"]);
    useFilesStore.getState().emptyTrash();
    expect(useFilesStore.getState().trashedIds).toEqual([]);
    expect(useFilesStore.getState().destroyedIds).toEqual(["file:resume", "desktop:kali-konsole"]);
  });

  it("destroy removes items permanently without passing through the trash", () => {
    useFilesStore.getState().moveToTrash(["file:resume", "desktop:kali-konsole"]);
    useFilesStore.getState().destroy(["file:resume"]);
    expect(useFilesStore.getState().trashedIds).toEqual(["desktop:kali-konsole"]);
    expect(useFilesStore.getState().destroyedIds).toEqual(["file:resume"]);
  });

  it("trashing the Trash folder itself destroys it along with the trash contents", () => {
    useFilesStore.getState().moveToTrash(["file:resume"]);
    useFilesStore.getState().moveToTrash(["folder:trash"]);
    expect(useFilesStore.getState().trashedIds).toEqual([]);
    expect(useFilesStore.getState().destroyedIds).toEqual(["file:resume", "folder:trash"]);
  });

  it("once the Trash folder is destroyed, further deletions are permanent", () => {
    useFilesStore.getState().moveToTrash(["folder:trash"]);
    useFilesStore.getState().moveToTrash(["file:resume"]);
    expect(useFilesStore.getState().trashedIds).toEqual([]);
    expect(useFilesStore.getState().destroyedIds).toEqual(["folder:trash", "file:resume"]);
  });

  it("resetFiles restores the factory state (the timeshift escape hatch)", () => {
    useFilesStore.getState().moveToTrash(["folder:trash"]);
    useFilesStore.getState().moveToTrash(["file:resume", "desktop:home"]);
    useFilesStore.getState().resetFiles();
    expect(useFilesStore.getState().trashedIds).toEqual([]);
    expect(useFilesStore.getState().destroyedIds).toEqual([]);
  });

  it("rehydrates the persisted file state after a simulated reload", async () => {
    useFilesStore.getState().moveToTrash(["file:resume"]);
    useFilesStore.getState().destroy(["desktop:kali-konsole"]);

    const persistedRaw = window.localStorage.getItem(FILES_STORAGE_KEY);
    expect(persistedRaw).toBeTruthy();

    useFilesStore.setState({ trashedIds: [], destroyedIds: [] });
    window.localStorage.setItem(FILES_STORAGE_KEY, persistedRaw as string);
    await useFilesStore.persist.rehydrate();

    expect(useFilesStore.getState().trashedIds).toEqual(["file:resume"]);
    expect(useFilesStore.getState().destroyedIds).toEqual(["desktop:kali-konsole"]);
  });
});
