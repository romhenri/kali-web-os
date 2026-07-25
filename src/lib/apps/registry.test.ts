import { describe, expect, it } from "vitest";
import {
  APP_DEFINITIONS,
  filterAppDefinitions,
  getAppDefinition,
  getAppDefinitionsByCategory,
  getCommonAppDefinitions,
  KALI_CATEGORIES,
} from "./registry";

describe("getAppDefinition", () => {
  it("finds a registered app by id", () => {
    expect(getAppDefinition("terminal")?.title).toBe("Konsole");
  });
});

describe("getAppDefinitionsByCategory", () => {
  it("returns only apps whose category matches", () => {
    const result = getAppDefinitionsByCategory("Information Gathering");
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((app) => app.category === "Information Gathering")).toBe(true);
  });

  it("returns an empty list for a category with no apps registered", () => {
    expect(getAppDefinitionsByCategory("Wireless Attacks")).toEqual([]);
  });

  it("registers sqlmap under Vulnerability Analysis", () => {
    const result = getAppDefinitionsByCategory("Vulnerability Analysis");
    expect(result.map((app) => app.id)).toContain("sqlmap");
  });

  it("registers John the Ripper under Password Attacks", () => {
    const result = getAppDefinitionsByCategory("Password Attacks");
    expect(result.map((app) => app.id)).toContain("john");
  });
});

describe("sqlmap registration", () => {
  it("is registered with the sqlmap title and icon", () => {
    const sqlmap = getAppDefinition("sqlmap");
    expect(sqlmap?.title).toBe("sqlmap");
    expect(sqlmap?.icon).toBe("sqlmap");
  });

  it("is not marked as a common app", () => {
    expect(getCommonAppDefinitions().some((app) => app.id === "sqlmap")).toBe(false);
  });
});

describe("John the Ripper registration", () => {
  it("is registered with the John the Ripper title and john icon", () => {
    const john = getAppDefinition("john");
    expect(john?.title).toBe("John the Ripper");
    expect(john?.icon).toBe("john");
  });

  it("is not marked as a common app", () => {
    expect(getCommonAppDefinitions().some((app) => app.id === "john")).toBe(false);
  });
});

describe("getCommonAppDefinitions", () => {
  it("returns only apps marked as common", () => {
    const result = getCommonAppDefinitions();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((app) => app.common)).toBe(true);
  });

  it("includes Firefox", () => {
    expect(getCommonAppDefinitions().some((app) => app.id === "firefox")).toBe(true);
  });
});

describe("filterAppDefinitions", () => {
  it("returns every app when the query is empty", () => {
    expect(filterAppDefinitions("")).toEqual(APP_DEFINITIONS);
  });

  it("matches case-insensitively on title", () => {
    expect(filterAppDefinitions("konsole")).toHaveLength(1);
    expect(filterAppDefinitions("KONSOLE")).toHaveLength(1);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterAppDefinitions("nonexistent")).toEqual([]);
  });
});

describe("KALI_CATEGORIES", () => {
  it("lists all twelve real Kali categories", () => {
    expect(KALI_CATEGORIES).toHaveLength(12);
  });
});
