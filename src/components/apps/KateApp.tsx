"use client";

import { useEffect } from "react";
import { AppIcon } from "@/components/icons";
import { DOLPHIN_FOLDER_TREE } from "@/lib/apps/dolphin-files";
import {
  isSameKateFile,
  KATE_FOLDERS,
  listKateDocuments,
  resolveKateFile,
  type KateFolder,
} from "@/lib/apps/kate-file";
import { useKateStore, type KateFileRef } from "@/lib/apps/kate-store";
import { classifyMarkdownLines } from "@/lib/apps/markdown-lines";
import type { SiteContent } from "@/lib/content/types";
import { fileItemIdForRef, isFolderVisible, isFsItemGone, type FsState } from "@/lib/files/items";
import { useFilesStore } from "@/lib/files/store";
import type { IconId } from "@/lib/icons/registry";
import { accentRgba } from "@/lib/settings/accents";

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
  const currentFolder = useKateStore((state) => state.currentFolder);
  const currentFile = useKateStore((state) => state.currentFile);
  const openFolder = useKateStore((state) => state.openFolder);
  const closeFolder = useKateStore((state) => state.closeFolder);
  const openFile = useKateStore((state) => state.openFile);
  const trashedIds = useFilesStore((state) => state.trashedIds);
  const destroyedIds = useFilesStore((state) => state.destroyedIds);
  const movedIds = useFilesStore((state) => state.movedIds);

  const fsState: FsState = { trashedIds, destroyedIds, movedIds };

  // A trashed file drops out of the listing, same as in Dolphin — about.md
  // has no file on disk to trash. An already-open document stays in the
  // editor even once its file is gone, the way a real editor keeps the buffer.
  function visibleDocuments(folder: KateFolder) {
    return listKateDocuments(content, folder).filter(
      (document) =>
        document.ref.kind === "about" || !isFsItemGone(fileItemIdForRef(document.ref), fsState),
    );
  }

  // Trashing the open folder — from Dolphin, or the desktop — leaves this
  // window scoped to somewhere that no longer exists, so it falls back to
  // asking for a folder again rather than listing a dead one.
  useEffect(() => {
    if (currentFolder && !isFolderVisible(currentFolder, { trashedIds, destroyedIds, movedIds })) {
      closeFolder();
    }
  }, [currentFolder, trashedIds, destroyedIds, movedIds, closeFolder]);

  function chooseFolder(folder: KateFolder) {
    // Opening a folder lands on its first document, so choosing one shows
    // something to read instead of an empty editor.
    const [first] = visibleDocuments(folder);
    if (first) openFile(first.ref);
    else openFolder(folder);
  }

  if (!currentFolder) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#0d1117] p-6 font-mono text-sm text-cyan-50">
        <AppIcon id="kate" className="h-10 w-10" />
        <p className="text-xs text-cyan-100/60">Open a folder to start editing.</p>
        <div className="flex w-full max-w-xs flex-col gap-1">
          {KATE_FOLDERS.filter((folder) => isFolderVisible(folder, fsState)).map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => chooseFolder(folder)}
              className="flex items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-white/10"
            >
              <AppIcon
                id={(folder === "root" ? "home" : "documents") as IconId}
                className="h-5 w-5 shrink-0"
              />
              <span className="truncate">{DOLPHIN_FOLDER_TREE[folder].label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const documents = visibleDocuments(currentFolder);
  const folderLabel = DOLPHIN_FOLDER_TREE[currentFolder].label;
  const resolved = currentFile ? resolveKateFile(content, currentFile) : null;
  const lines = resolved ? classifyMarkdownLines(resolved.body) : [];

  // Wide enough for the longest line number, so the gutter never shifts the
  // text as you scroll into four-digit territory.
  const gutterWidth = `${String(lines.length).length + 1}ch`;

  function documentRow(name: string, ref: KateFileRef) {
    const isOpen = currentFile !== null && isSameKateFile(ref, currentFile);
    return (
      <button
        key={name}
        type="button"
        aria-current={isOpen ? "page" : undefined}
        onClick={() => openFile(ref)}
        className="flex w-full items-center gap-2 py-1 pr-3 pl-5 text-left text-xs hover:bg-white/10"
        style={isOpen ? { backgroundColor: accentRgba(0.22) } : undefined}
      >
        <span className="truncate">{name}</span>
      </button>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#0d1117] font-mono text-sm">
      <div className="border-b border-white/10 px-3 py-1 text-xs text-cyan-100/70">
        {resolved?.filename ?? folderLabel}
      </div>

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Folder"
          className="w-44 shrink-0 overflow-y-auto border-r border-white/10 py-2"
        >
          <button
            type="button"
            onClick={closeFolder}
            title="Open another folder"
            className="flex w-full items-center gap-2 px-3 py-1 text-left text-xs text-cyan-100/70 hover:bg-white/10"
          >
            <AppIcon
              id={(currentFolder === "root" ? "home" : "documents") as IconId}
              className="h-4 w-4 shrink-0"
            />
            <span className="truncate">{folderLabel}</span>
          </button>
          <div className="pt-1">
            {documents.map((document) => documentRow(document.name, document.ref))}
            {documents.length === 0 && (
              <p className="px-3 py-1 text-xs text-cyan-100/40">Empty folder.</p>
            )}
          </div>
        </nav>

        <div className="min-h-0 flex-1 overflow-auto py-2">
          {lines.map((line, index) => (
            <div key={index} className="flex items-start gap-3 px-3">
              <span
                className="shrink-0 text-right tabular-nums text-cyan-100/25 select-none"
                style={{ width: gutterWidth }}
              >
                {index + 1}
              </span>
              <span className={`whitespace-pre-wrap ${LINE_CLASSES[line.kind]}`}>
                {line.text || " "}
              </span>
            </div>
          ))}
          {!resolved && <p className="px-3 text-xs text-cyan-100/40">No document open.</p>}
        </div>
      </div>

      <div className="flex justify-end border-t border-white/10 px-3 py-1 text-[11px] text-cyan-100/50">
        {resolved ? `${lines.length} ${lines.length === 1 ? "line" : "lines"}` : folderLabel}
      </div>
    </div>
  );
}
