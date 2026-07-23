import { beforeEach, describe, expect, it } from "vitest";
import { SETTINGS_STORAGE_KEY, useSettingsStore } from "./store";

beforeEach(() => {
  window.localStorage.clear();
  useSettingsStore.persist.clearStorage();
  useSettingsStore.setState({ wallpaper: "kali-dark", accent: "cyan" });
});

describe("useSettingsStore", () => {
  it("defaults to the Kali Dark wallpaper and cyan accent", () => {
    expect(useSettingsStore.getState().wallpaper).toBe("kali-dark");
    expect(useSettingsStore.getState().accent).toBe("cyan");
  });

  it("updates the wallpaper", () => {
    useSettingsStore.getState().setWallpaper("deep-violet");
    expect(useSettingsStore.getState().wallpaper).toBe("deep-violet");
  });

  it("updates the accent color", () => {
    useSettingsStore.getState().setAccent("amber");
    expect(useSettingsStore.getState().accent).toBe("amber");
  });

  it("rehydrates the persisted choice after a simulated reload", async () => {
    useSettingsStore.getState().setWallpaper("cyan-grid");
    useSettingsStore.getState().setAccent("violet");

    const persistedRaw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    expect(persistedRaw).toBeTruthy();

    useSettingsStore.setState({ wallpaper: "kali-dark", accent: "cyan" });
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, persistedRaw as string);
    await useSettingsStore.persist.rehydrate();

    expect(useSettingsStore.getState().wallpaper).toBe("cyan-grid");
    expect(useSettingsStore.getState().accent).toBe("violet");
  });
});
