export type MarkdownLineKind = "heading" | "list-item" | "code-fence" | "text";

export interface ClassifiedLine {
  kind: MarkdownLineKind;
  text: string;
}

/**
 * A deliberately simple, line-level classifier — not a real Markdown parser.
 * It's enough to give Kate a "syntax highlighted" look (headings/lists/code
 * fences styled differently) without pulling in a full Markdown/AST library
 * for what's ultimately a cosmetic effect on plain-text CV content.
 */
export function classifyMarkdownLines(body: string): ClassifiedLine[] {
  return body.split("\n").map((line) => {
    if (/^#{1,6}\s/.test(line)) return { kind: "heading", text: line };
    if (/^[-*]\s/.test(line)) return { kind: "list-item", text: line };
    if (line.trim().startsWith("```")) return { kind: "code-fence", text: line };
    return { kind: "text", text: line };
  });
}
