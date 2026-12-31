import { describe, expect, it } from "vitest";
import {
  countFilters,
  DEFAULT_LIST_STATE,
  listHref,
  parseListState,
  parseSearchQuery,
} from "./search-params";

describe("list URLs", () => {
  it("reads what it writes", () => {
    const state = {
      ...DEFAULT_LIST_STATE,
      minPrice: 500_000,
      colors: ["white" as const, "black" as const],
      sizes: ["over-200" as const],
      categories: ["روشنایی", "مبلمان"].sort(),
      inStock: true,
      sort: "price-asc" as const,
      page: 2,
    };
    const url = new URL(listHref("/search", state, "میز & صندلی"), "http://x");
    const params = Object.fromEntries(url.searchParams);
    expect(parseListState(params)).toEqual(state);
    expect(parseSearchQuery(params)).toBe("میز & صندلی");
    expect(countFilters(state)).toBe(7);
  });

  it("keeps the plain address when nothing is chosen", () => {
    expect(parseListState({})).toEqual(DEFAULT_LIST_STATE);
    expect(listHref("/categories/a", DEFAULT_LIST_STATE)).toBe("/categories/a");
  });

  it("ignores broken values and turns a reversed price range around", () => {
    expect(
      parseListState({
        color: "black,pinkish,black",
        material: ["wood", "metal"],
        sort: "random",
        page: "-3",
        minPrice: "abc",
        availability: "yes",
      }),
    ).toEqual({
      ...DEFAULT_LIST_STATE,
      colors: ["black"],
      materials: ["wood"],
    });
    expect(
      parseListState({ minPrice: "۹۰۰۰", maxPrice: "1000" }),
    ).toMatchObject({ minPrice: 1000, maxPrice: 9000 });
  });
});
