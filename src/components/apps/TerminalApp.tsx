"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  runTerminalCommand,
  type CommandContext,
  type CommandEffect,
} from "@/lib/apps/terminal-commands";
import { openKateWithFile } from "@/lib/apps/kate-store";
import { historyDown, historyUp } from "@/lib/apps/terminal-history";
import { useTerminalStore } from "@/lib/apps/terminal-store";
import type { SiteContent } from "@/lib/content/types";
import { useFilesStore } from "@/lib/files/store";
import { useSettingsStore } from "@/lib/settings/store";
import { useWindowManagerStore } from "@/lib/window-manager/store";

const PROMPT = "root@kali:~#";

interface HistoryLine {
  kind: "command" | "output";
  text: string;
}

interface TerminalAppProps {
  content: SiteContent;
}

/** Snapshot the live desktop state the command engine may read. */
function buildContext(content: SiteContent): CommandContext {
  const windows = useWindowManagerStore.getState().windows;
  const settings = useSettingsStore.getState();
  return {
    content,
    now: new Date(),
    openWindowCount: Object.values(windows).filter((window) => window.isOpen).length,
    accent: settings.accent,
    wallpaper: settings.wallpaper,
  };
}

/**
 * The single place a command's side effect is dispatched to the real stores —
 * the engine only *describes* the effect (see terminal-commands.ts). Clearing
 * the screen is intentionally not handled here: it mutates this component's own
 * history state, so the caller handles it inline.
 */
function applyCommandEffect(effect: CommandEffect) {
  switch (effect.kind) {
    case "clear-screen":
      return;
    case "reset-files":
      useFilesStore.getState().resetFiles();
      return;
    case "open-app":
      useWindowManagerStore.getState().openWindow(effect.appId);
      return;
    case "close-app":
      useWindowManagerStore.getState().closeWindow(effect.appId);
      return;
    case "open-kate":
      openKateWithFile(effect.file);
      return;
    case "set-accent":
      useSettingsStore.getState().setAccent(effect.accent);
      return;
    case "set-wallpaper":
      useSettingsStore.getState().setWallpaper(effect.wallpaper);
      return;
  }
}

export function TerminalApp({ content }: TerminalAppProps) {
  // Skips the generic greeting when opened via a shortcut that already
  // queued a command (e.g. the kali.txt desktop icon) — that command's own
  // output takes its place instead of the two competing for the first line.
  const [history, setHistory] = useState<HistoryLine[]>(() =>
    useTerminalStore.getState().pendingCommand
      ? []
      : [{ kind: "output", text: "Type `help` to see the available commands." }],
  );
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingCommand = useTerminalStore((state) => state.pendingCommand);
  const setPendingCommand = useTerminalStore((state) => state.setPendingCommand);
  const commandHistory = useTerminalStore((state) => state.commandHistory);
  const pushCommand = useTerminalStore((state) => state.pushCommand);
  // Which history entry the input is showing, or null while on the live line.
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  // The live line's text, remembered while browsing history so ArrowDown past
  // the newest command restores what the visitor was midway through typing.
  const draftRef = useRef("");
  // Guards against running the same queued command twice — React (in
  // development, under StrictMode) invokes effects an extra time per commit,
  // which would otherwise double up the appended history for one open.
  const consumedCommandRef = useRef<string | null>(null);

  // Run one command line and reflect it: append the prompt line + output (or
  // wipe history on clear), then dispatch its side effect. The one path shared
  // by typed input and queued commands, so both interpret a result identically.
  const runAndRender = useCallback(
    (raw: string) => {
      const result = runTerminalCommand(raw, buildContext(content));
      const commandLine: HistoryLine = { kind: "command", text: raw };
      const outputLines: HistoryLine[] = result.output.map((text) => ({ kind: "output", text }));

      setHistory((previous) =>
        result.effect?.kind === "clear-screen" ? [] : [...previous, commandLine, ...outputLines],
      );
      if (result.effect) applyCommandEffect(result.effect);
    },
    [content],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  useEffect(() => {
    if (!pendingCommand) {
      consumedCommandRef.current = null;
      return;
    }
    if (consumedCommandRef.current === pendingCommand) return;
    consumedCommandRef.current = pendingCommand;

    // Syncs history with an external system (the terminal-store's queued
    // command, set by a desktop shortcut) rather than reacting to this
    // component's own state, which is exactly what an effect is for.
    runAndRender(pendingCommand);
    setPendingCommand(null);
  }, [pendingCommand, runAndRender, setPendingCommand]);

  function submit() {
    runAndRender(input);
    pushCommand(input);
    setHistoryIndex(null);
    draftRef.current = "";
    setInput("");
  }

  // ArrowUp/ArrowDown recall through the session's command history. Stepping off
  // the live line stashes its draft; stepping back past the newest restores it.
  function recall(direction: "up" | "down") {
    const nextIndex =
      direction === "up"
        ? historyUp(commandHistory, historyIndex)
        : historyDown(commandHistory, historyIndex);
    if (nextIndex === historyIndex) return;

    if (historyIndex === null) draftRef.current = input;
    setHistoryIndex(nextIndex);
    setInput(nextIndex === null ? draftRef.current : commandHistory[nextIndex]);
  }

  return (
    <div
      className="flex h-full flex-col bg-[#0d1117] p-2 font-mono text-sm text-green-300"
      onClick={() => inputRef.current?.focus()}
    >
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        {history.map((line, index) => (
          <div key={index} className="whitespace-pre-wrap">
            {line.kind === "command" ? (
              <>
                <span className="text-cyan-400">{PROMPT}</span> {line.text}
              </>
            ) : (
              line.text
            )}
          </div>
        ))}
        <div className="flex items-center gap-1">
          <span className="text-cyan-400">{PROMPT}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                submit();
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                recall("up");
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                recall("down");
              }
            }}
            autoFocus
            spellCheck={false}
            className="flex-1 border-none bg-transparent text-green-300 outline-none"
            aria-label="Terminal input"
          />
        </div>
      </div>
    </div>
  );
}
