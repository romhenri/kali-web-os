"use client";

import { useEffect, useState } from "react";
import { AppIcon } from "@/components/icons";
import { ClickOutsideBackdrop } from "@/components/ClickOutsideBackdrop";
import { accentRgba } from "@/lib/settings/accents";
import { useFavoritesStore } from "@/lib/settings/favorites";
import { useTrayMenuStore } from "@/lib/taskbar/tray-menu-store";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import {
  APP_DEFINITIONS,
  filterAppDefinitions,
  getAppDefinition,
  getAppDefinitionsByCategory,
  getCommonAppDefinitions,
  KALI_CATEGORIES,
  type AppDefinition,
  type KaliCategory,
} from "@/lib/apps/registry";

type BottomTab = "favorites" | "applications" | "common" | "history" | "leave";

const KALI_ICONS_DIR = "/icons/kali-icons";

// The real Kali/OffSec category icon set (public/icons/kali-icons/) uses a
// MITRE-ATT&CK-flavored taxonomy, not this project's SPEC.md category names,
// so each category is mapped to its closest semantic match rather than a
// literal filename match.
const CATEGORY_ICON_FILE: Record<KaliCategory, string> = {
  "Information Gathering": "kali-reconnaissance.svg",
  "Vulnerability Analysis": "kali-discovery.svg",
  "Web Application Analysis": "kali-web-vulnerability-scanning.svg",
  "Password Attacks": "kali-credential-access.svg",
  "Wireless Attacks": "kali-lateral-movement.svg",
  "Reverse Engineering": "kali-laboratories.svg",
  "Exploitation Tools": "kali-execution.svg",
  "Sniffing & Spoofing": "kali-collection.svg",
  "Post Exploitation": "kali-privilege-escalation.svg",
  Forensics: "kali-forensics.svg",
  "Reporting Tools": "kali-reporting-tools.svg",
  "Social Engineering Tools": "kali-initial-access.svg",
};

const TAB_ICON_FILE: Record<BottomTab, string> = {
  favorites: "kali-resource-development.svg",
  applications: "kali-kali-offsec-links.svg",
  common: "kali-services-and-other-tools.svg",
  history: "kali-command-and-control.svg",
  leave: "kali-impact.svg",
};

const BOTTOM_TABS: { id: BottomTab; label: string }[] = [
  { id: "favorites", label: "Favorites" },
  { id: "applications", label: "Applications" },
  { id: "common", label: "Common" },
  { id: "history", label: "History" },
  { id: "leave", label: "Leave" },
];

function KaliIcon({ file, alt, className }: { file: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- decorative menu icon, not a content image
  return <img src={`${KALI_ICONS_DIR}/${file}`} alt={alt} className={className} />;
}

function FavoriteCheckbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden
        style={
          checked
            ? { borderColor: accentRgba(0.8), backgroundColor: accentRgba(0.25) }
            : undefined
        }
        className="pointer-events-none flex h-4 w-4 items-center justify-center rounded-sm border border-cyan-100/40 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-400/60"
      >
        {checked && (
          <svg
            viewBox="0 0 16 16"
            className="h-3 w-3"
            style={{ color: accentRgba(1) }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8.5 6.5 12 13 4.5" />
          </svg>
        )}
      </span>
    </span>
  );
}

function AppRow({ app, onSelect }: { app: AppDefinition; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
    >
      <AppIcon id={app.icon} className="h-5 w-5" />
      {app.title}
    </button>
  );
}

export function ApplicationLauncher() {
  const open = useTrayMenuStore((state) => state.openMenu === "launcher");
  const toggleMenu = useTrayMenuStore((state) => state.toggleMenu);
  const closeMenu = useTrayMenuStore((state) => state.closeMenu);
  const [activeTab, setActiveTab] = useState<BottomTab>("applications");
  const [expandedCategories, setExpandedCategories] = useState<Set<KaliCategory | "all">>(
    new Set(),
  );
  const [query, setQuery] = useState("");
  const [showFavoritesPicker, setShowFavoritesPicker] = useState(false);
  const openWindow = useWindowManagerStore((state) => state.openWindow);
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleMenu("launcher");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleMenu]);

  function close() {
    closeMenu("launcher");
    setQuery("");
    setExpandedCategories(new Set());
    setActiveTab("applications");
    setShowFavoritesPicker(false);
  }

  function selectApp(app: AppDefinition) {
    openWindow(app.id);
    close();
  }

  function selectTab(tab: BottomTab) {
    setActiveTab(tab);
    setExpandedCategories(new Set());
    setQuery("");
  }

  function toggleCategory(category: KaliCategory | "all") {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }

  const isSearching = query.trim().length > 0;
  const searchResults = isSearching ? filterAppDefinitions(query) : [];
  const commonApps = getCommonAppDefinitions();
  const favoriteApps = favoriteIds
    .map((id) => getAppDefinition(id))
    .filter((app): app is AppDefinition => app !== undefined);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => toggleMenu("launcher")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Application Launcher"
        className="flex items-center gap-1.5 rounded px-2 py-1 text-cyan-100 hover:bg-white/10"
      >
        <AppIcon id="launcher" className="h-6 w-6" />
      </button>

      {open && (
        <>
          <ClickOutsideBackdrop label="Close Application Launcher" onClose={close} />
          <div
            role="menu"
            className="absolute bottom-full left-0 z-50 mb-2 flex h-120 w-96 flex-col overflow-hidden rounded border border-black/30 bg-[#292c37] shadow-2xl"
          >
            {showFavoritesPicker && (
              <div
                role="dialog"
                aria-label="Select Favorite Applications"
                className="absolute inset-0 z-10 flex flex-col bg-[#292c37]"
              >
                <div className="flex items-center justify-between border-b border-black/30 bg-[#22252e] p-3">
                  <p className="text-sm font-medium text-cyan-100">Select Favorite Applications</p>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setShowFavoritesPicker(false)}
                    className="rounded px-2 py-1 text-cyan-100/60 hover:bg-white/10 hover:text-cyan-100"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-1 text-sm">
                  {APP_DEFINITIONS.map((app) => (
                    <label
                      key={app.id}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-cyan-100 hover:bg-white/10"
                    >
                      <FavoriteCheckbox
                        checked={favoriteIds.includes(app.id)}
                        onChange={() => toggleFavorite(app.id)}
                      />
                      <AppIcon id={app.icon} className="h-5 w-5" />
                      {app.title}
                    </label>
                  ))}
                </div>
                <div className="border-t border-black/30 bg-[#22252e] p-2 text-right">
                  <button
                    type="button"
                    onClick={() => setShowFavoritesPicker(false)}
                    className="rounded bg-cyan-500/20 px-3 py-1 text-xs text-cyan-100 hover:bg-cyan-500/30"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 border-b border-black/30 bg-[#22252e] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#292c37] ring-2 ring-cyan-400/40">
                <AppIcon id="launcher" className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cyan-100">root</p>
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveTab("applications");
                  }}
                  placeholder="Search…"
                  className="mt-1 w-full rounded border border-black/30 bg-[#292c37] px-2 py-1 text-xs text-cyan-50 placeholder:text-cyan-100/40 focus:border-cyan-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-1 text-sm">
              {activeTab === "favorites" ? (
                <div className="flex h-full flex-col">
                  <div className="flex-1">
                    {favoriteApps.length === 0 ? (
                      <p className="px-2 py-3 text-center text-xs text-cyan-100/40">
                        No favorite applications yet.
                      </p>
                    ) : (
                      favoriteApps.map((app) => (
                        <AppRow key={app.id} app={app} onSelect={() => selectApp(app)} />
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFavoritesPicker(true)}
                    className="px-2 py-1.5 text-left text-xs text-cyan-300 hover:underline"
                  >
                    Select favorite applications…
                  </button>
                </div>
              ) : activeTab === "common" ? (
                commonApps.length > 0 ? (
                  commonApps.map((app) => (
                    <AppRow key={app.id} app={app} onSelect={() => selectApp(app)} />
                  ))
                ) : (
                  <p className="px-2 py-1.5 text-xs text-cyan-100/40">No apps here yet.</p>
                )
              ) : activeTab !== "applications" ? (
                <p className="p-4 text-center text-xs text-cyan-100/40">
                  Not available in this demo.
                </p>
              ) : isSearching ? (
                searchResults.length > 0 ? (
                  searchResults.map((app) => (
                    <AppRow key={app.id} app={app} onSelect={() => selectApp(app)} />
                  ))
                ) : (
                  <p className="px-2 py-1.5 text-xs text-cyan-100/40">No matches.</p>
                )
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => toggleCategory("all")}
                    aria-expanded={expandedCategories.has("all")}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
                  >
                    <KaliIcon
                      file={TAB_ICON_FILE.applications}
                      alt="All Applications"
                      className="h-5 w-5"
                    />
                    <span className="font-medium">All Applications</span>
                    <span
                      aria-hidden
                      className={`ml-auto text-cyan-100/40 transition-transform ${
                        expandedCategories.has("all") ? "rotate-90" : ""
                      }`}
                    >
                      ›
                    </span>
                  </button>
                  {expandedCategories.has("all") && (
                    <div className="pl-4">
                      {APP_DEFINITIONS.map((app) => (
                        <AppRow key={app.id} app={app} onSelect={() => selectApp(app)} />
                      ))}
                    </div>
                  )}
                  <p className="px-2 pt-2 pb-1 text-[10px] tracking-wide text-cyan-100/40 uppercase">
                    Usual Applications
                  </p>
                  {KALI_CATEGORIES.map((category, index) => {
                    const categoryApps = getAppDefinitionsByCategory(category);
                    const isExpanded = expandedCategories.has(category);
                    return (
                      <div key={category}>
                        <button
                          type="button"
                          onClick={() => toggleCategory(category)}
                          aria-expanded={isExpanded}
                          className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-cyan-100 hover:bg-white/10"
                        >
                          <KaliIcon
                            file={CATEGORY_ICON_FILE[category]}
                            alt={category}
                            className="h-5 w-5 shrink-0"
                          />
                          <span className="truncate">
                            {String(index + 1).padStart(2, "0")} - {category}
                          </span>
                          <span
                            aria-hidden
                            className={`ml-auto text-cyan-100/40 transition-transform ${
                              isExpanded ? "rotate-90" : ""
                            }`}
                          >
                            ›
                          </span>
                        </button>
                        {isExpanded && (
                          <div className="pl-4">
                            {categoryApps.length === 0 ? (
                              <p className="px-2 py-1.5 text-xs text-cyan-100/40">
                                No apps here yet.
                              </p>
                            ) : (
                              categoryApps.map((app) => (
                                <AppRow key={app.id} app={app} onSelect={() => selectApp(app)} />
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="flex items-stretch border-t border-black/30 bg-[#22252e]">
              {BOTTOM_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`flex flex-1 flex-col items-center gap-1 py-2 text-[10px] ${
                    activeTab === tab.id ? "text-cyan-300" : "text-cyan-100/50 hover:text-cyan-100"
                  }`}
                >
                  <KaliIcon file={TAB_ICON_FILE[tab.id]} alt={tab.label} className="h-5 w-5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
