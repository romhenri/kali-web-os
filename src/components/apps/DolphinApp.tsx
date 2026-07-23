"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { openKateWithFile, type KateFileRef } from "@/lib/apps/kate-store";
import type { SiteContent } from "@/lib/content/types";

interface DolphinFile {
  name: string;
  fileRef: KateFileRef;
}

type Folder = "root" | "projects" | "experience";

interface DolphinAppProps {
  content: SiteContent;
}

export function DolphinApp({ content }: DolphinAppProps) {
  const [folder, setFolder] = useState<Folder>("root");

  const filesByFolder: Record<Folder, DolphinFile[]> = {
    root: [{ name: "resume.pdf", fileRef: { kind: "resume" } }],
    projects: content.projects.map((project) => ({
      name: `${project.slug}.md`,
      fileRef: { kind: "project", slug: project.slug },
    })),
    experience: content.experience.map((entry) => ({
      name: `${entry.slug}.md`,
      fileRef: { kind: "experience", slug: entry.slug },
    })),
  };

  const folders: { id: Folder; label: string }[] =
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
