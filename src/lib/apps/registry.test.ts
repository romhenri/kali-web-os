import { describe, expect, it } from "vitest";
import {
  APP_DEFINITIONS,
  filterAppDefinitions,
  getAppDefinition,
  getAppDefinitionsByCategory,
  KALI_CATEGORIES,
} from "./registry";

describe("getAppDefinition", () => {
  it("finds a registered app by id", () => {
    expect(getAppDefinition("placeholder")?.title).toBe("Placeholder Window");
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
});

describe("filterAppDefinitions", () => {
  it("returns every app when the query is empty", () => {
    expect(filterAppDefinitions("")).toEqual(APP_DEFINITIONS);
  });

  it("matches case-insensitively on title", () => {
    expect(filterAppDefinitions("placeholder")).toHaveLength(1);
    expect(filterAppDefinitions("PLACEHOLDER")).toHaveLength(1);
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
