import { describe, expect, it } from "vitest";
import { classifyMarkdownLines } from "./markdown-lines";

describe("classifyMarkdownLines", () => {
  it("classifies headings", () => {
    expect(classifyMarkdownLines("# Title").map((l) => l.kind)).toEqual(["heading"]);
    expect(classifyMarkdownLines("## Subtitle").map((l) => l.kind)).toEqual(["heading"]);
  });

  it("classifies list items", () => {
    expect(classifyMarkdownLines("- item\n* other").map((l) => l.kind)).toEqual([
      "list-item",
      "list-item",
    ]);
  });

  it("classifies code fences", () => {
    expect(classifyMarkdownLines("```ts").map((l) => l.kind)).toEqual(["code-fence"]);
  });

  it("classifies everything else as plain text", () => {
    expect(classifyMarkdownLines("Just a sentence.").map((l) => l.kind)).toEqual(["text"]);
  });

  it("preserves the original text and line count", () => {
    const lines = classifyMarkdownLines("# Title\nBody line");
    expect(lines.map((l) => l.text)).toEqual(["# Title", "Body line"]);
  });
});
