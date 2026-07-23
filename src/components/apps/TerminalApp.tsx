"use client";

import { useEffect, useRef, useState } from "react";
import { runTerminalCommand } from "@/lib/apps/terminal-commands";
import type { SiteContent } from "@/lib/content/types";

const PROMPT = "root@kali:~#";

interface HistoryLine {
  kind: "command" | "output";
  text: string;
}

interface TerminalAppProps {
  content: SiteContent;
}

export function TerminalApp({ content }: TerminalAppProps) {
  const [history, setHistory] = useState<HistoryLine[]>([
    { kind: "output", text: "Type `help` to see the available commands." },
  ]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  function submit() {
    const result = runTerminalCommand(input, content);
    const commandLine: HistoryLine = { kind: "command", text: input };
    const outputLines: HistoryLine[] = result.output.map((text) => ({ kind: "output", text }));

    setHistory((previous) => (result.clear ? [] : [...previous, commandLine, ...outputLines]));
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
