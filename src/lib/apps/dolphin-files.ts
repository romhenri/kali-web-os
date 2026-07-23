import type { SiteContent } from "@/lib/content/types";
import type { KateFileRef } from "./kate-store";

export type DolphinFolder = "root" | "projects" | "experience";

export interface DolphinFile {
  name: string;
  fileRef: KateFileRef;
}

/**
 * The folder → file listing Dolphin browses, derived from the same content
 * loaded for Terminal/Kate — kept next to `resolveKateFile` (its inverse:
 * file ref → resolved content) rather than assembled inline in the Dolphin
 * component.
 */
export function listDolphinFiles(content: SiteContent): Record<DolphinFolder, DolphinFile[]> {
  return {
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
}
