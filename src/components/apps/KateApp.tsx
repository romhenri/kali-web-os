"use client";

import { classifyMarkdownLines } from "@/lib/apps/markdown-lines";
import { resolveKateFile } from "@/lib/apps/kate-file";
import { useKateStore } from "@/lib/apps/kate-store";
import type { SiteContent } from "@/lib/content/types";

const LINE_CLASSES: Record<string, string> = {
  heading: "text-cyan-300 font-semibold",
  "list-item": "text-fuchsia-300",
  "code-fence": "text-amber-300",
  text: "text-cyan-50/90",
};

interface KateAppProps {
  content: SiteContent;
}

export function KateApp({ content }: KateAppProps) {
  const currentFile = useKateStore((state) => state.currentFile);
  const { filename, body } = resolveKateFile(content, currentFile);
  const lines = classifyMarkdownLines(body);

  return (
    <div className="flex h-full flex-col bg-[#0d1117] font-mono text-sm">
      <div className="border-b border-white/10 px-3 py-1 text-xs text-cyan-100/70">
        {filename}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {lines.map((line, index) => (
          <div key={index} className={`whitespace-pre-wrap ${LINE_CLASSES[line.kind]}`}>
            {line.text || " "}
          </div>
        ))}
      </div>
    </div>
  );
}
