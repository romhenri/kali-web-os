import { describe, expect, it } from "vitest";
import { KALI_BANNER_LINES } from "./kali-banner";
import { ROMHENRI_BANNER_LINES } from "./romhenri-banner";
import { runTerminalCommand } from "./terminal-commands";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "Line one\nLine two" },
  resume: { body: "Resume line" },
  projects: [
    { slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "" },
    { slug: "beta", title: "Beta", summary: "", stack: [], url: "#", body: "" },
  ],
  experience: [],
};

describe("runTerminalCommand", () => {
  it("whoami prints root", () => {
    expect(runTerminalCommand("whoami", content).output).toEqual(["root"]);
  });

  it("cat about.txt prints the about content, one line per entry", () => {
    expect(runTerminalCommand("cat about.txt", content).output).toEqual([
      "Line one",
      "Line two",
    ]);
  });

  it("cat resume.txt prints the resume content", () => {
    expect(runTerminalCommand("cat resume.txt", content).output).toEqual(["Resume line"]);
  });

  it("cat kali.txt prints the Kali banner", () => {
    expect(runTerminalCommand("cat kali.txt", content).output).toEqual(KALI_BANNER_LINES);
  });

  it("cat romhenri.txt prints the romhenri banner", () => {
    expect(runTerminalCommand("cat romhenri.txt", content).output).toEqual(
      ROMHENRI_BANNER_LINES,
    );
  });

  it("cat reports a missing file, like a real cat would", () => {
    expect(runTerminalCommand("cat nope.txt", content).output).toEqual([
      "cat: nope.txt: No such file or directory",
    ]);
  });

  it("ls projects/ lists every project slug", () => {
    expect(runTerminalCommand("ls projects/", content).output).toEqual(["alpha.md  beta.md"]);
  });

  it("clear signals the terminal should clear its history", () => {
    expect(runTerminalCommand("clear", content)).toEqual({ output: [], clear: true });
  });

  it("help lists the available commands", () => {
    expect(runTerminalCommand("help", content).output.length).toBeGreaterThan(0);
  });

  it("sudo timeshift --restore signals a file-system factory reset", () => {
    const result = runTerminalCommand("sudo timeshift --restore", content);
    expect(result.resetFiles).toBe(true);
    expect(result.output.length).toBeGreaterThan(0);
  });

  it("an unrecognized command reports command not found", () => {
    expect(runTerminalCommand("sudo rm -rf /", content).output).toEqual([
      "bash: sudo rm -rf /: command not found",
    ]);
  });

  it("an empty command produces no output", () => {
    expect(runTerminalCommand("   ", content).output).toEqual([]);
  });
});
