"use client";

import { useEffect, useRef, useState } from "react";
import { runTerminalCommand } from "@/lib/apps/terminal-commands";
import { useTerminalStore } from "@/lib/apps/terminal-store";
import type { SiteContent } from "@/lib/content/types";
import { useFilesStore } from "@/lib/files/store";

const PROMPT = "root@kali:~#";

interface HistoryLine {
  kind: "command" | "output";
  text: string;
}

interface TerminalAppProps {
  content: SiteContent;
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
  // Guards against running the same queued command twice — React (in
  // development, under StrictMode) invokes effects an extra time per commit,
  // which would otherwise double up the appended history for one open.
  const consumedCommandRef = useRef<string | null>(null);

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

    const result = runTerminalCommand(pendingCommand, content);
    const commandLine: HistoryLine = { kind: "command", text: pendingCommand };
    const outputLines: HistoryLine[] = result.output.map((text) => ({ kind: "output", text }));

    // Syncs history with an external system (the terminal-store's queued
    // command, set by a desktop shortcut) rather than reacting to this
    // component's own state, which is exactly what an effect is for.
    setHistory((previous) => (result.clear ? [] : [...previous, commandLine, ...outputLines]));
    if (result.resetFiles) useFilesStore.getState().resetFiles();
    setPendingCommand(null);
  }, [pendingCommand, content, setPendingCommand]);

  function submit() {
    const result = runTerminalCommand(input, content);
    const commandLine: HistoryLine = { kind: "command", text: input };
    const outputLines: HistoryLine[] = result.output.map((text) => ({ kind: "output", text }));

    setHistory((previous) => (result.clear ? [] : [...previous, commandLine, ...outputLines]));
    if (result.resetFiles) useFilesStore.getState().resetFiles();
    setInput("");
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
              if (event.key === "Enter") submit();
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
