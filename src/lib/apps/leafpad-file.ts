import type { SiteContent } from "@/lib/content/types";
import type { LeafpadFileRef } from "./leafpad-store";
import { resolveTextFile } from "./text-files";

export interface ResolvedLeafpadFile {
  filename: string;
  body: string;
}

export function resolveLeafpadFile(
  content: SiteContent,
  file: LeafpadFileRef,
): ResolvedLeafpadFile {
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
