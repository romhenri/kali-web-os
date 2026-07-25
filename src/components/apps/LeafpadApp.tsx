"use client";

import { classifyMarkdownLines } from "@/lib/apps/markdown-lines";
import { resolveLeafpadFile } from "@/lib/apps/leafpad-file";
import { useLeafpadStore } from "@/lib/apps/leafpad-store";
import type { SiteContent } from "@/lib/content/types";

const LINE_CLASSES: Record<string, string> = {
  heading: "text-cyan-300 font-semibold",
  "list-item": "text-fuchsia-300",
  "code-fence": "text-amber-300",
  text: "text-cyan-50/90",
};

interface LeafpadAppProps {
  content: SiteContent;
}

export function LeafpadApp({ content }: LeafpadAppProps) {
  const currentFile = useLeafpadStore((state) => state.currentFile);
  const { filename, body } = resolveLeafpadFile(content, currentFile);
  const lines = classifyMarkdownLines(body);

  return (
    <div className="flex h-full flex-col bg-[#0d1117] font-mono text-sm">
      <div className="border-b border-white/10 px-3 py-1 text-xs text-cyan-100/70">
        {filename}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {lines.map((line, index) => (
          <div key={index} className={`whitespace-pre-wrap ${LINE_CLASSES[line.kind]}`}>
            {line.text || " "}
          </div>
        ))}
      </div>
    </div>
  );
}
