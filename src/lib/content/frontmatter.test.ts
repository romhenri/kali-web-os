import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "./frontmatter";

describe("parseFrontmatter", () => {
  it("extracts flat key/value pairs and the body", () => {
    const raw = "---\ntitle: Hello World\nstack: TS, React\n---\n\nBody text here.";
    const { data, body } = parseFrontmatter(raw);

    expect(data).toEqual({ title: "Hello World", stack: "TS, React" });
    expect(body).toBe("Body text here.");
  });

  it("treats the whole file as body when there is no frontmatter block", () => {
    const { data, body } = parseFrontmatter("Just plain text.\nNo frontmatter.");
    expect(data).toEqual({});
    expect(body).toBe("Just plain text.\nNo frontmatter.");
  });

  it("ignores lines without a colon inside the frontmatter block", () => {
    const raw = "---\ntitle: X\nmalformed line\n---\nBody";
    const { data } = parseFrontmatter(raw);
    expect(data).toEqual({ title: "X" });
  });
});
