import { beforeEach, describe, expect, it } from "vitest";
import { SETTINGS_STORAGE_KEY, useSettingsStore } from "./store";

beforeEach(() => {
  window.localStorage.clear();
  useSettingsStore.persist.clearStorage();
  useSettingsStore.setState({ wallpaper: "kali-strips", accent: "cyan", volume: 70 });
});

describe("useSettingsStore", () => {
  it("defaults to the Kali Strips wallpaper, cyan accent, and 70 volume", () => {
    expect(useSettingsStore.getState().wallpaper).toBe("kali-strips");
    expect(useSettingsStore.getState().accent).toBe("cyan");
    expect(useSettingsStore.getState().volume).toBe(70);
  });

  it("updates the wallpaper", () => {
    useSettingsStore.getState().setWallpaper("deep-violet");
    expect(useSettingsStore.getState().wallpaper).toBe("deep-violet");
  });

  it("updates the accent color", () => {
    useSettingsStore.getState().setAccent("amber");
    expect(useSettingsStore.getState().accent).toBe("amber");
  });

  it("updates and clamps the volume", () => {
    useSettingsStore.getState().setVolume(42);
    expect(useSettingsStore.getState().volume).toBe(42);

    useSettingsStore.getState().setVolume(150);
    expect(useSettingsStore.getState().volume).toBe(100);

    useSettingsStore.getState().setVolume(-10);
    expect(useSettingsStore.getState().volume).toBe(0);
  });

  it("rehydrates the persisted choice after a simulated reload", async () => {
    useSettingsStore.getState().setWallpaper("cyan-grid");
    useSettingsStore.getState().setAccent("violet");
    useSettingsStore.getState().setVolume(33);

    const persistedRaw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    expect(persistedRaw).toBeTruthy();

    useSettingsStore.setState({ wallpaper: "kali-dark", accent: "cyan", volume: 70 });
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, persistedRaw as string);
    await useSettingsStore.persist.rehydrate();

    expect(useSettingsStore.getState().wallpaper).toBe("cyan-grid");
    expect(useSettingsStore.getState().accent).toBe("violet");
    expect(useSettingsStore.getState().volume).toBe(33);
  });
});
