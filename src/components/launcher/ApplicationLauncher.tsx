"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import {
  filterAppDefinitions,
  getAppDefinitionsByCategory,
  KALI_CATEGORIES,
  type KaliCategory,
} from "@/lib/apps/registry";

export function ApplicationLauncher() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expandedCategory, setExpandedCategory] = useState<KaliCategory | null>(null);
  const openWindow = useWindowManagerStore((state) => state.openWindow);

  function close() {
    setOpen(false);
    setQuery("");
  }

  const isSearching = query.trim().length > 0;
  const searchResults = isSearching ? filterAppDefinitions(query) : [];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Application Launcher"
        className="flex items-center gap-1.5 rounded px-2 py-1 text-cyan-100 hover:bg-white/10"
      >
        <AppIcon id="launcher" className="h-6 w-6" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close Application Launcher"
            onClick={close}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="menu"
            className="absolute bottom-full left-0 z-50 mb-2 flex h-96 w-80 flex-col overflow-hidden rounded border border-cyan-400/30 bg-[#1a1a2e] shadow-2xl"
          >
            <div className="border-b border-white/10 p-2">
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search applications…"
                className="w-full rounded border border-white/10 bg-[#0d1117] px-2 py-1 text-sm text-cyan-50 placeholder:text-cyan-100/40 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-1 text-sm">
              {isSearching
                ? searchResults.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        openWindow(app.id);
                        close();
                      }}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
                    >
                      <AppIcon id={app.icon} className="h-4 w-4" />
                      {app.title}
                    </button>
                  ))
                : KALI_CATEGORIES.map((category) => {
                    const apps = getAppDefinitionsByCategory(category);
                    const isExpanded = expandedCategory === category;
                    return (
                      <div key={category}>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCategory(isExpanded ? null : category)
                          }
                          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
                        >
                          <span>{category}</span>
                          <span className="text-cyan-100/50">{isExpanded ? "−" : "+"}</span>
                        </button>
                        {isExpanded && (
                          <div className="pl-4">
                            {apps.length === 0 && (
                              <p className="px-2 py-1 text-xs text-cyan-100/40">
                                No apps here yet.
                              </p>
                            )}
                            {apps.map((app) => (
                              <button
                                key={app.id}
                                type="button"
                                onClick={() => {
                                  openWindow(app.id);
                                  close();
                                }}
                                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
                              >
                                <AppIcon id={app.icon} className="h-4 w-4" />
                                {app.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              {isSearching && searchResults.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-cyan-100/40">No matches.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
