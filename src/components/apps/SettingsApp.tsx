"use client";

import { useState } from "react";

import { ACCENT_COLORS, ACCENTS } from "@/lib/settings/accents";
import { useSettingsStore } from "@/lib/settings/store";
import { WALLPAPER_IDS, WALLPAPERS } from "@/lib/settings/wallpapers";

interface SettingsTab {
  id: string;
  label: string;
  Panel: () => React.ReactElement;
}

const SETTINGS_TABS: SettingsTab[] = [
  { id: "appearance", label: "Appearance", Panel: AppearancePanel },
];

export function SettingsApp() {
  const [activeTab, setActiveTab] = useState(SETTINGS_TABS[0].id);
  const active = SETTINGS_TABS.find((tab) => tab.id === activeTab) ?? SETTINGS_TABS[0];

  return (
    <div className="flex h-full bg-[#0d1117] text-sm text-cyan-50">
      <nav className="w-44 shrink-0 border-r border-white/10 bg-black/20 p-2">
        <ul className="flex flex-col gap-1">
          {SETTINGS_TABS.map((tab) => (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={tab.id === active.id ? "page" : undefined}
                className={`w-full rounded px-3 py-2 text-left text-xs ${
                  tab.id === active.id
                    ? "bg-white/10 text-cyan-50"
                    : "text-cyan-100/70 hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex-1 overflow-y-auto">
        <active.Panel />
      </div>
    </div>
  );
}

function AppearancePanel() {
  const wallpaper = useSettingsStore((state) => state.wallpaper);
  const accent = useSettingsStore((state) => state.accent);
  const setWallpaper = useSettingsStore((state) => state.setWallpaper);
  const setAccent = useSettingsStore((state) => state.setAccent);

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <section>
        <h2 className="mb-2 text-xs tracking-wide text-cyan-100/60 uppercase">Wallpaper</h2>
        <div className="flex gap-3">
          {WALLPAPER_IDS.map((id) => {
            const definition = WALLPAPERS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setWallpaper(id)}
                className={`flex flex-col items-center gap-1 rounded border px-3 py-2 text-xs ${
                  wallpaper === id
                    ? "border-white/60 bg-white/10"
                    : "border-white/10 hover:bg-white/5"
                }`}
              >
                <span
                  className="h-8 w-14 rounded bg-cover bg-center"
                  style={{
                    backgroundColor: "#0d1117",
                    backgroundImage: definition.image
                      ? `url(${definition.image})`
                      : definition.gradient,
                  }}
                />
                {definition.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xs tracking-wide text-cyan-100/60 uppercase">Accent color</h2>
        <div className="flex gap-3">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setAccent(color)}
              aria-label={ACCENTS[color].label}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                accent === color ? "border-white" : "border-transparent"
              }`}
              style={{ backgroundColor: ACCENTS[color].hex }}
            />
          ))}
        </div>
      </section>

      <p className="text-xs text-cyan-100/40">
        Changes apply immediately and are remembered on your next visit.
      </p>
    </div>
  );
}
