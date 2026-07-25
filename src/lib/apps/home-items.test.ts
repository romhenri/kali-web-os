import { describe, expect, it } from "vitest";
import { listHomeItems } from "./home-items";

describe("listHomeItems", () => {
  it("lists kali.txt and romhenri.txt as files, and kali.konsole as a Konsole launcher", () => {
    expect(listHomeItems()).toEqual([
      { kind: "file", name: "kali.txt", fileRef: { kind: "text-file", filename: "kali.txt" } },
      { kind: "file", name: "romhenri.txt", fileRef: { kind: "text-file", filename: "romhenri.txt" } },
      { kind: "konsole", name: "kali.konsole", command: "cat kali.txt" },
    ]);
  });
});
