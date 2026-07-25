import type { SiteContent } from "@/lib/content/types";
import type { IconId } from "@/lib/icons/registry";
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

export interface DolphinPlace {
  folder: DolphinFolder;
  label: string;
  icon: IconId;
}

/**
 * The Places sidebar's fixed shortcuts, top to bottom — the same three the
 * desktop puts on the wallpaper (Home/Documents/Trash), which is what real
 * Dolphin's Places panel does too: top-level destinations only, never the
 * whole tree. Anything trashed is filtered out at render time, so the panel
 * can't offer a way into a folder that no longer exists.
 */
export const DOLPHIN_PLACES: DolphinPlace[] = [
  { folder: "root", label: "Home", icon: "home" },
  { folder: "documents", label: "Documents", icon: "documents" },
  { folder: "trash", label: "Trash", icon: "trash" },
];

/**
 * Which Places row reads as current while viewing `folder`: the deepest place
 * on its breadcrumb. Browsing Documents/projects keeps Documents highlighted
 * rather than leaving the whole panel looking inactive.
 */
export function activeDolphinPlace(folder: DolphinFolder): DolphinFolder {
  const trail = getDolphinBreadcrumb(folder);
  const places = DOLPHIN_PLACES.map((place) => place.folder);
  return trail.filter((segment) => places.includes(segment)).at(-1) ?? "root";
}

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
 * component. `root` is always empty here — Home's contents (files *and*
 * the kali.konsole launcher) come from home-items.ts's listHomeItems
 * instead, the one list both Dolphin's Home view and the desktop render.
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
