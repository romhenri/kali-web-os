import fs from "node:fs";
import path from "node:path";
import { parseFrontmatter } from "./frontmatter";
import type { ExperienceEntry, ProjectEntry, SiteContent } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readMarkdownFile(relativePath: string) {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, relativePath), "utf-8");
  return parseFrontmatter(raw);
}

function readMarkdownDir(relativeDir: string) {
  const dirPath = path.join(CONTENT_DIR, relativeDir);
  return fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const { data, body } = readMarkdownFile(path.join(relativeDir, file));
      return { slug: file.replace(/\.md$/, ""), data, body };
    });
}

/**
 * Server-only: reads the real CV content (bio/resume/projects/experience)
 * from local Markdown files. Every app that displays this content (Terminal,
 * Kate, Dolphin) reads it through this single loader rather than re-parsing
 * files themselves.
 */
export function getSiteContent(): SiteContent {
  const about = readMarkdownFile("about.md");
  const resume = readMarkdownFile("resume.md");

  const projects: ProjectEntry[] = readMarkdownDir("projects").map(({ slug, data, body }) => ({
    slug,
    title: data.title ?? slug,
    summary: data.summary ?? "",
    stack: data.stack ? data.stack.split(",").map((s) => s.trim()) : [],
    url: data.url ?? "#",
    body,
  }));

  const experience: ExperienceEntry[] = readMarkdownDir("experience").map(({ slug, data, body }) => ({
    slug,
    role: data.role ?? slug,
    organization: data.organization ?? "",
    period: data.period ?? "",
    body,
  }));

  return {
    about: { body: about.body },
    resume: { body: resume.body },
    projects,
    experience,
  };
}
