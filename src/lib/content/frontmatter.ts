export interface ParsedMarkdown {
  data: Record<string, string>;
  body: string;
}

const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

/**
 * Minimal frontmatter parser for this project's needs: flat `key: value`
 * pairs only (no nesting/arrays) — a full YAML parser would be overkill for
 * the handful of fields our content files use.
 */
export function parseFrontmatter(raw: string): ParsedMarkdown {
  const match = raw.match(FRONTMATTER_PATTERN);
  if (!match) return { data: {}, body: raw.trim() };

  const [, frontmatterBlock, body] = match;
  const data: Record<string, string> = {};

  for (const line of frontmatterBlock.split("\n")) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) continue;
    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (key) data[key] = value;
  }

  return { data, body: body.trim() };
}
