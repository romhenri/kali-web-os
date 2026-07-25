import { describe, expect, it } from "vitest";
import { KALI_BANNER_LINES } from "./kali-banner";
import { ROMHENRI_BANNER_LINES } from "./romhenri-banner";
import { runTerminalCommand, type CommandContext } from "./terminal-commands";
import type { SiteContent } from "@/lib/content/types";

const content: SiteContent = {
  about: { body: "Line one\nLine two" },
  resume: { body: "Resume line" },
  projects: [
    { slug: "alpha", title: "Alpha", summary: "", stack: [], url: "#", body: "Alpha body" },
    { slug: "beta", title: "Beta", summary: "", stack: [], url: "#", body: "" },
  ],
  experience: [
    { slug: "acme", role: "Engineer", organization: "Acme", period: "2020", body: "Acme body" },
  ],
};

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    content,
    now: new Date("2026-07-25T14:03:11Z"),
    openWindowCount: 1,
    accent: "cyan",
    wallpaper: "kali-strips",
    ...overrides,
  };
}

/** Convenience for the common `.output` assertions. */
const out = (command: string, context = ctx()) => runTerminalCommand(command, context).output;

describe("runTerminalCommand", () => {
  it("whoami prints root", () => {
    expect(out("whoami")).toEqual(["root"]);
  });

  it("cat about.txt prints the about content, one line per entry", () => {
    expect(out("cat about.txt")).toEqual(["Line one", "Line two"]);
  });

  it("cat resume.txt prints the resume content", () => {
    expect(out("cat resume.txt")).toEqual(["Resume line"]);
  });

  it("cat kali.txt prints the Kali banner", () => {
    expect(out("cat kali.txt")).toEqual(KALI_BANNER_LINES);
  });

  it("cat romhenri.txt prints the romhenri banner", () => {
    expect(out("cat romhenri.txt")).toEqual(ROMHENRI_BANNER_LINES);
  });

  it("cat reports a missing file, like a real cat would", () => {
    expect(out("cat nope.txt")).toEqual(["cat: nope.txt: No such file or directory"]);
  });

  describe("ls", () => {
    it("lists Home (subfolders + home items) for bare ls, ls ~, and ls .", () => {
      const home = ["documents/  trash/  kali.txt  romhenri.txt  kali.konsole"];
      expect(out("ls")).toEqual(home);
      expect(out("ls ~")).toEqual(home);
      expect(out("ls .")).toEqual(home);
    });

    it("lists Documents with its subfolders and the resume", () => {
      expect(out("ls documents")).toEqual(["projects/  experience/  resume.pdf"]);
    });

    it("lists projects with or without a trailing slash", () => {
      expect(out("ls projects/")).toEqual(["alpha.md  beta.md"]);
      expect(out("ls projects")).toEqual(["alpha.md  beta.md"]);
    });

    it("lists experience entries", () => {
      expect(out("ls experience")).toEqual(["acme.md"]);
    });

    it("resolves a folder by the final path segment without a working directory", () => {
      expect(out("ls documents/projects")).toEqual(["alpha.md  beta.md"]);
    });

    it("prints nothing for an empty folder", () => {
      expect(out("ls trash")).toEqual([]);
    });

    it("reports a folder that does not exist", () => {
      expect(out("ls nope")).toEqual(["ls: cannot access 'nope': No such file or directory"]);
    });
  });

  it("clear signals the terminal should clear its history", () => {
    expect(runTerminalCommand("clear", ctx())).toEqual({
      output: [],
      effect: { kind: "clear-screen" },
    });
  });

  it("help lists the available commands", () => {
    expect(out("help").length).toBeGreaterThan(0);
  });

  it("sudo timeshift --restore signals a file-system factory reset", () => {
    const result = runTerminalCommand("sudo timeshift --restore", ctx());
    expect(result.effect).toEqual({ kind: "reset-files" });
    expect(result.output.length).toBeGreaterThan(0);
  });

  it("an unrecognized command reports command not found", () => {
    expect(out("sudo rm -rf /")).toEqual(["bash: sudo rm -rf /: command not found"]);
  });

  it("an empty command produces no output", () => {
    expect(out("   ")).toEqual([]);
  });

  describe("open / close", () => {
    it("opens an app by its id", () => {
      expect(runTerminalCommand("open dolphin", ctx()).effect).toEqual({
        kind: "open-app",
        appId: "dolphin",
      });
    });

    it("opens an app by its (case-insensitive) title", () => {
      expect(runTerminalCommand("open KONSOLE", ctx()).effect).toEqual({
        kind: "open-app",
        appId: "terminal",
      });
    });

    it("closes an app", () => {
      expect(runTerminalCommand("close kate", ctx()).effect).toEqual({
        kind: "close-app",
        appId: "kate",
      });
    });

    it("reports an unknown app", () => {
      expect(out("open nessus")).toEqual(["open: nessus: no such application"]);
    });

    it("prints usage when given no app", () => {
      expect(out("open")).toEqual(["usage: open <app>"]);
    });
  });

  describe("code", () => {
    it("opens about in Kate", () => {
      expect(runTerminalCommand("code about.txt", ctx()).effect).toEqual({
        kind: "open-kate",
        file: { kind: "about" },
      });
    });

    it("opens a project markdown file in Kate", () => {
      expect(runTerminalCommand("code projects/alpha.md", ctx()).effect).toEqual({
        kind: "open-kate",
        file: { kind: "project", slug: "alpha" },
      });
    });

    it("reports a missing file", () => {
      expect(out("code nope.md")).toEqual(["code: nope.md: No such file or directory"]);
    });
  });

  describe("theme", () => {
    it("sets a valid accent", () => {
      expect(runTerminalCommand("theme accent violet", ctx()).effect).toEqual({
        kind: "set-accent",
        accent: "violet",
      });
    });

    it("sets a valid wallpaper", () => {
      expect(runTerminalCommand("theme wallpaper cyan-grid", ctx()).effect).toEqual({
        kind: "set-wallpaper",
        wallpaper: "cyan-grid",
      });
    });

    it("bare theme lists the options and current values", () => {
      const lines = out("theme", ctx({ accent: "amber", wallpaper: "kali-dark" }));
      expect(lines.some((line) => line.includes("accent=amber"))).toBe(true);
      expect(lines.some((line) => line.includes("wallpaper=kali-dark"))).toBe(true);
    });

    it("rejects an invalid accent without an effect", () => {
      const result = runTerminalCommand("theme accent chartreuse", ctx());
      expect(result.effect).toBeUndefined();
      expect(result.output[0]).toContain("not a valid accent");
    });
  });

  describe("info commands", () => {
    it("date prints the injected time in UTC", () => {
      expect(out("date")).toEqual(["Sat Jul 25 14:03:11 UTC 2026"]);
    });

    it("neofetch reflects live desktop state", () => {
      const lines = out("neofetch", ctx({ openWindowCount: 4, accent: "green" }));
      expect(lines.some((line) => line.includes("Windows: 4 open"))).toBe(true);
      expect(lines.some((line) => line.includes("Green"))).toBe(true);
      expect(lines.some((line) => line.includes("Projects: 2"))).toBe(true);
      expect(lines.some((line) => line.includes("Experience: 1"))).toBe(true);
    });

    it("echo prints its argument", () => {
      expect(out("echo hello world")).toEqual(["hello world"]);
    });

    it("bare echo prints a blank line", () => {
      expect(out("echo")).toEqual([""]);
    });

    it("pwd prints the working directory", () => {
      expect(out("pwd")).toEqual(["/root"]);
    });

    it("cowsay wraps the text in a bubble sized to it", () => {
      const lines = out("cowsay moo");
      expect(lines[0]).toBe(" _____");
      expect(lines[1]).toBe("< moo >");
      expect(lines[2]).toBe(" -----");
      expect(lines.some((line) => line.includes("^__^"))).toBe(true);
    });
  });
});
