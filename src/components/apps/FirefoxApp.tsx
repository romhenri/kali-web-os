"use client";

import { useState } from "react";
import type { SiteContent } from "@/lib/content/types";

interface BrowserTab {
  label: string;
  url: string;
}

interface FirefoxAppProps {
  content: SiteContent;
}

// GitHub/LinkedIn refuse to be framed (X-Frame-Options), so rather than an
// iframe that would just render blank, each tab shows a small "loaded page"
// card with the real destination and a real link to open it — same effect
// the spec asks for (real links, browsed inside the desktop metaphor)
// without a broken embed.
const FIXED_TABS: BrowserTab[] = [
  { label: "GitHub", url: "https://github.com/replace-me" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/replace-me" },
];

export function FirefoxApp({ content }: FirefoxAppProps) {
  const tabs: BrowserTab[] = [
    ...FIXED_TABS,
    ...content.projects.map((project) => ({ label: project.title, url: project.url })),
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTab = tabs[activeIndex];

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-sm text-cyan-50">
      <div className="flex items-center gap-1 border-b border-white/10 bg-[#111319] px-1 pt-1">
        {tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`max-w-32 truncate rounded-t px-3 py-1 text-xs ${
              index === activeIndex
                ? "bg-[#0d1117] text-cyan-100"
                : "text-cyan-100/50 hover:text-cyan-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="border-b border-white/10 px-3 py-1.5 text-xs text-cyan-100/60">
        {activeTab.url}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-cyan-100/70">{activeTab.label}</p>
        <a
          href={activeTab.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded border border-cyan-400/40 px-3 py-1.5 text-cyan-300 hover:bg-white/10"
        >
          Open in a new tab ↗
        </a>
      </div>
    </div>
  );
}
