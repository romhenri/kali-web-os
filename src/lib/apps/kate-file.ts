import type { SiteContent } from "@/lib/content/types";
import type { DolphinFolder } from "./dolphin-files";
import { listHomeItems } from "./home-items";
import type { KateFileRef } from "./kate-store";
import { resolveTextFile } from "./text-files";

export interface ResolvedKateFile {
  filename: string;
  body: string;
}

export function resolveKateFile(content: SiteContent, file: KateFileRef): ResolvedKateFile {
  switch (file.kind) {
    case "about":
      return { filename: "about.md", body: content.about.body };
    case "resume":
      return { filename: "resume.md", body: content.resume.body };
    case "project": {
      const project = content.projects.find((entry) => entry.slug === file.slug);
      return {
        filename: `projects/${file.slug}.md`,
        body: project?.body ?? "File not found.",
      };
    }
    case "experience": {
      const entry = content.experience.find((item) => item.slug === file.slug);
      return {
        filename: `experience/${file.slug}.md`,
        body: entry?.body ?? "File not found.",
      };
    }
    case "text-file": {
      const lines = resolveTextFile(file.filename, content);
      return { filename: file.filename, body: lines?.join("\n") ?? "File not found." };
    }
  }
}

/**
 * The inverse of `resolveKateFile`: a typed filename (as `cat`/Dolphin spell
 * it) back to the `KateFileRef` that opens it, or null when no such document
 * exists. Backs Terminal's `code <file>` so opening a file in Kate from the
 * shell shares one resolution path with the rest of the simulated filesystem
 * instead of a second hardcoded name map. `about`/`resume` are matched before
 * the generic text-file lookup because `resolveTextFile` also answers to
 * `about.txt`/`resume.txt` — but those are real CMS documents, not fixed text
 * files, so they must resolve to their own ref kinds.
 */
export function resolveKateFileRef(filename: string, content: SiteContent): KateFileRef | null {
  const name = filename.trim();
  if (name === "about.txt" || name === "about.md") return { kind: "about" };
  if (name === "resume.txt" || name === "resume.md") return { kind: "resume" };

  const projectMatch = name.match(/^projects\/(.+)\.md$/);
  if (projectMatch) {
    const slug = projectMatch[1];
    return content.projects.some((project) => project.slug === slug)
      ? { kind: "project", slug }
      : null;
  }

  const experienceMatch = name.match(/^experience\/(.+)\.md$/);
  if (experienceMatch) {
    const slug = experienceMatch[1];
    return content.experience.some((entry) => entry.slug === slug)
      ? { kind: "experience", slug }
      : null;
  }

  return resolveTextFile(name, content) ? { kind: "text-file", filename: name } : null;
}

export interface KateDocument {
  ref: KateFileRef;
  /** Leaf name shown in the sidebar — always the last segment of `filename`. */
  name: string;
}

/**
 * The folders Kate can be opened on. Trash is excluded: it holds no
 * openable documents, only items awaiting restore.
 */
export type KateFolder = Exclude<DolphinFolder, "trash">;

export const KATE_FOLDERS: KateFolder[] = ["root", "documents", "projects", "experience"];

/**
 * Which folder a document belongs to — the same place Dolphin lists it (see
 * listDolphinFiles). about.md is the one document with no file on disk; it
 * counts as living in Home, where Kate starts.
 */
export function kateFolderOf(file: KateFileRef): KateFolder {
  switch (file.kind) {
    case "about":
    case "text-file":
      return "root";
    case "resume":
      return "documents";
    case "project":
      return "projects";
    case "experience":
      return "experience";
  }
}

/** Whether two refs point at the same document — sidebar rows use it to mark the open one. */
export function isSameKateFile(a: KateFileRef, b: KateFileRef): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "project" || a.kind === "experience") return a.slug === (b as typeof a).slug;
  if (a.kind === "text-file") return a.filename === (b as typeof a).filename;
  return true;
}

/**
 * What Kate's sidebar lists for the folder it was opened on — like an IDE, a
 * window is scoped to one folder and shows nothing from anywhere else. The
 * contents mirror the same simulated filesystem Dolphin browses (see
 * home-items.ts and listDolphinFiles), with about.md added to Home: Kate's
 * default buffer, the one document with no file on disk, which is exactly why
 * Dolphin never shows it. Names come back through `resolveKateFile` rather
 * than being spelled out again, so a sidebar row can't disagree with the title
 * bar it opens.
 */
export function listKateDocuments(content: SiteContent, folder: KateFolder): KateDocument[] {
  const document = (ref: KateFileRef): KateDocument => ({
    ref,
    name: resolveKateFile(content, ref).filename.split("/").at(-1) ?? "",
  });

  switch (folder) {
    case "root":
      return [
        document({ kind: "about" }),
        ...listHomeItems()
          .filter((item) => item.kind === "file")
          .map((item) => document(item.fileRef)),
      ];
    case "documents":
      return [document({ kind: "resume" })];
    case "projects":
      return content.projects.map((project) => document({ kind: "project", slug: project.slug }));
    case "experience":
      return content.experience.map((entry) => document({ kind: "experience", slug: entry.slug }));
  }
}
