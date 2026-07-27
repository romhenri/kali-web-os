"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Lock, RotateCw } from "lucide-react";
import {
  FIREFOX_TABS,
  buildTranslateUrl,
  parseTranslateResponse,
  TRANSLATE_LANGUAGES,
  type FirefoxTab,
  type LanguageCode,
} from "@/lib/apps/firefox";

export function FirefoxApp() {
  const tabs = FIREFOX_TABS;
  const [activeIndex, setActiveIndex] = useState(0);
  // Bumped on Reload; folded into the iframe key so a cross-origin frame (whose
  // history we're not allowed to touch) remounts back to its source URL.
  const [reloadNonce, setReloadNonce] = useState(0);
  const activeTab = tabs[activeIndex];

  // Embed tabs remount their iframe; the translator remounts to reset its form.
  const canReload = activeTab.kind === "embed" || activeTab.kind === "translator";

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-sm text-cyan-50">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#111319] px-2 py-1.5">
        {/* Back/forward can't be driven inside a cross-origin iframe, so they're
            rendered for Firefox authenticity but stay disabled. */}
        <button
          type="button"
          disabled
          aria-label="Back"
          className="rounded p-1 text-cyan-100/25"
        >
          <ArrowLeft size={16} />
        </button>
        <button
          type="button"
          disabled
          aria-label="Forward"
          className="rounded p-1 text-cyan-100/25"
        >
          <ArrowRight size={16} />
        </button>
        <button
          type="button"
          aria-label="Reload"
          disabled={!canReload}
          onClick={() => setReloadNonce((n) => n + 1)}
          className={`rounded p-1 ${
            canReload
              ? "text-cyan-100/70 hover:bg-white/10 hover:text-cyan-100"
              : "text-cyan-100/25"
          }`}
        >
          <RotateCw size={16} />
        </button>
        <div className="flex flex-1 items-center gap-2 truncate rounded-full bg-[#0d1117] px-3 py-1 text-xs text-cyan-100/70">
          <Lock size={12} className="shrink-0 text-cyan-300/70" />
          <span className="truncate">{activeTab.url}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-white/10 bg-[#111319] px-1 pt-1">
        {tabs.map((tab, index) => (
          <button
            key={`${tab.label}-${index}`}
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

      <div className="min-h-0 flex-1">
        <TabView tab={activeTab} reloadNonce={reloadNonce} />
      </div>
    </div>
  );
}

function TabView({ tab, reloadNonce }: { tab: FirefoxTab; reloadNonce: number }) {
  if (tab.kind === "embed") {
    const frame = (
      <iframe
        key={`${tab.embedUrl}-${reloadNonce}`}
        src={tab.embedUrl}
        title={tab.label}
        className="absolute inset-0 h-full w-full border-0 bg-white"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    );

    // "video": center the player on a dark backdrop, capped width, 16:9 box —
    // YouTube letterboxes internally, so it reads as a video in a page.
    if (tab.layout === "video") {
      return (
        <div className="flex h-full w-full items-center justify-center bg-black p-3 sm:p-4">
          <div className="relative aspect-video max-h-full w-full max-w-4xl overflow-hidden rounded-md bg-black shadow-lg">
            {frame}
          </div>
        </div>
      );
    }

    // "fill": web pages/maps stretch to the whole window, clamped so they can't
    // overflow the scrollable content area.
    return <div className="relative h-full w-full overflow-hidden">{frame}</div>;
  }

  return <TranslatorPanel key={reloadNonce} />;
}

// idle → the output box shows the last successful translation (if any);
// error carries its message so the two can never be set inconsistently.
type TranslateStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string };

function TranslatorPanel() {
  const [source, setSource] = useState<LanguageCode>("en");
  const [target, setTarget] = useState<LanguageCode>("pt");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<TranslateStatus>({ kind: "idle" });

  async function translate() {
    const text = input.trim();
    if (!text) {
      return;
    }
    setStatus({ kind: "loading" });
    try {
      const res = await fetch(buildTranslateUrl(text, source, target));
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const json = await res.json();
      setOutput(parseTranslateResponse(json));
      setStatus({ kind: "idle" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Translation failed" });
    }
  }

  function swap() {
    setSource(target);
    setTarget(source);
    setInput(output);
    setOutput(input);
  }

  return (
    <div className="flex h-full flex-col gap-3 overflow-auto p-4">
      <div className="flex items-center gap-2 text-xs">
        <LanguageSelect value={source} onChange={setSource} label="From" />
        <button
          type="button"
          onClick={swap}
          aria-label="Swap languages"
          className="rounded px-2 py-1 text-cyan-100/70 hover:bg-white/10"
        >
          ⇄
        </button>
        <LanguageSelect value={target} onChange={setTarget} label="To" />
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type text to translate…"
        className="h-24 w-full resize-none rounded border border-white/10 bg-[#111319] p-2 text-cyan-50 outline-none focus:border-cyan-400/50"
      />

      <button
        type="button"
        onClick={translate}
        disabled={status.kind === "loading" || !input.trim()}
        className="self-start rounded border border-cyan-400/40 px-3 py-1.5 text-xs text-cyan-300 hover:bg-white/10 disabled:opacity-40"
      >
        {status.kind === "loading" ? "Translating…" : "Translate"}
      </button>

      <div className="min-h-16 w-full rounded border border-white/10 bg-[#111319] p-2">
        {status.kind === "error" ? (
          <p className="text-xs text-red-400">{status.message}</p>
        ) : (
          <p className="whitespace-pre-wrap text-cyan-50">{output}</p>
        )}
      </div>

      <p className="text-[10px] text-cyan-100/30">
        Powered by MyMemory · translations are machine-generated
      </p>
    </div>
  );
}

function LanguageSelect({
  value,
  onChange,
  label,
}: {
  value: LanguageCode;
  onChange: (value: LanguageCode) => void;
  label: string;
}) {
  return (
    <label className="flex items-center gap-1 text-cyan-100/60">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        className="rounded border border-white/10 bg-[#111319] px-2 py-1 text-cyan-50 outline-none focus:border-cyan-400/50"
      >
        {TRANSLATE_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </label>
  );
}
