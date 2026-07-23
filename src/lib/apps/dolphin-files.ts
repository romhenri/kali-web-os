import type { SiteContent } from "@/lib/content/types";
import type { KateFileRef } from "./kate-store";

export type DolphinFolder = "root" | "documents" | "trash" | "projects" | "experience";

/** The refs Dolphin can list as files — "about" only exists inside Kate, never on disk. */
export type DolphinFileRef = Exclude<KateFileRef, { kind: "about" }>;

export interface DolphinFile {
  name: string;
  fileRef: DolphinFileRef;
}

export interface DolphinFolderNode {
  label: string;
  parent: DolphinFolder | null;
  subfolders: DolphinFolder[];
}

/**
 * Mirrors the desktop's shortcut grid exactly (Home/Documents/Trash — see
 * DesktopIconGrid.tsx): Home is the root, Documents and Trash are its only
 * subfolders, and Documents holds the resume plus the projects/experience
 * content. This one tree is what the Desktop and Dolphin both read from, so
 * the two can't drift out of sync.
 */
export const DOLPHIN_FOLDER_TREE: Record<DolphinFolder, DolphinFolderNode> = {
  root: { label: "Home", parent: null, subfolders: ["documents", "trash"] },
  documents: { label: "Documents", parent: "root", subfolders: ["projects", "experience"] },
  trash: { label: "Trash", parent: "root", subfolders: [] },
  projects: { label: "projects", parent: "documents", subfolders: [] },
  experience: { label: "experience", parent: "documents", subfolders: [] },
};

/** The path from Home down to `folder`, inclusive — e.g. [root, documents, projects]. */
export function getDolphinBreadcrumb(folder: DolphinFolder): DolphinFolder[] {
  const trail: DolphinFolder[] = [];
  let current: DolphinFolder | null = folder;
  while (current) {
    trail.unshift(current);
    current = DOLPHIN_FOLDER_TREE[current].parent;
  }
  return trail;
}

/**
 * The folder → file listing Dolphin browses, derived from the same content
 * loaded for Terminal/Kate — kept next to `resolveKateFile` (its inverse:
 * file ref → resolved content) rather than assembled inline in the Dolphin
 * component.
 */
export function listDolphinFiles(content: SiteContent): Record<DolphinFolder, DolphinFile[]> {
  return {
    root: [],
    documents: [{ name: "resume.pdf", fileRef: { kind: "resume" } }],
    trash: [],
    projects: content.projects.map((project) => ({
      name: `${project.slug}.md`,
      fileRef: { kind: "project", slug: project.slug },
    })),
    experience: content.experience.map((entry) => ({
      name: `${entry.slug}.md`,
      fileRef: { kind: "experience", slug: entry.slug },
    })),
  };
}
