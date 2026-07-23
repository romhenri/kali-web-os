"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { listDolphinFiles, type DolphinFolder } from "@/lib/apps/dolphin-files";
import { openKateWithFile } from "@/lib/apps/kate-store";
import type { SiteContent } from "@/lib/content/types";

interface DolphinAppProps {
  content: SiteContent;
}

export function DolphinApp({ content }: DolphinAppProps) {
  const [folder, setFolder] = useState<DolphinFolder>("root");
  const filesByFolder = listDolphinFiles(content);

  const folders: { id: DolphinFolder; label: string }[] =
    folder === "root"
      ? [
          { id: "projects", label: "projects" },
          { id: "experience", label: "experience" },
        ]
      : [];

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-sm text-cyan-50">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 text-xs text-cyan-100/70">
        <button
          type="button"
          onClick={() => setFolder("root")}
          className="hover:underline"
        >
          ~
        </button>
        {folder !== "root" && <span>/ {folder}</span>}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-4 gap-3">
          {folders.map((subFolder) => (
            <button
              key={subFolder.id}
              type="button"
              onClick={() => setFolder(subFolder.id)}
              className="flex flex-col items-center gap-1 rounded p-2 hover:bg-white/10"
            >
              <AppIcon id="documents" className="h-8 w-8" />
              <span className="truncate text-xs">{subFolder.label}</span>
            </button>
          ))}
          {filesByFolder[folder].map((file) => (
            <button
              key={file.name}
              type="button"
              onClick={() => openKateWithFile(file.fileRef)}
              className="flex flex-col items-center gap-1 rounded p-2 hover:bg-white/10"
            >
              <AppIcon id="kate" className="h-8 w-8" />
              <span className="truncate text-xs">{file.name}</span>
            </button>
          ))}
        </div>
        {folders.length === 0 && filesByFolder[folder].length === 0 && (
          <p className="text-xs text-cyan-100/40">This folder is empty.</p>
        )}
      </div>
    </div>
  );
}
