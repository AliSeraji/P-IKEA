import { describe, expect, it } from "vitest";
import { mockProductRepository } from "@/lib/repositories/mock/product-repository";
import type { ProductFilters } from "./facets";
import { DEFAULT_LIST_STATE } from "./search-params";

const all = { page: 1, pageSize: 200 };

function filters(changes: Partial<ProductFilters>): ProductFilters {
  return { ...DEFAULT_LIST_STATE, ...changes };
}

async function namesWith(changes: Partial<ProductFilters>) {
  const { items } = await mockProductRepository.list({
    ...all,
    filters: filters(changes),
  });
  return items.map(({ name }) => name.en);
}

describe("product filters", () => {
  it("puts every real product into a colour and a material group", async () => {
    const { items } = await mockProductRepository.list(all);
    const real = items.filter(({ source }) => source !== null);
    const byColor = await namesWith({
      colors: [
        "white",
        "black",
        "grey",
        "beige",
        "brown",
        "wood",
        "silver",
      ].concat("green") as ProductFilters["colors"],
    });
    const byMaterial = await namesWith({
      materials: [
        "wood",
        "metal",
        "fabric",
        "glass",
        "ceramic",
        "plastic",
        "leather",
      ],
    });
    for (const { name } of real) {
      expect(byColor, name.en).toContain(name.en);
      expect(byMaterial, name.en).toContain(name.en);
    }
  });

  it("reads the main material, not its coating", async () => {
    const fabric = await namesWith({ materials: ["fabric"] });
    expect(fabric).toContain("OFELIA throw");
    expect(fabric).not.toContain("RÅSKOG trolley");
    expect(await namesWith({ materials: ["metal"] })).toContain(
      "RÅSKOG trolley",
    );
  });

  it("leaves out small parts such as clips and straps", async () => {
    expect(await namesWith({ materials: ["plastic"] })).not.toContain(
      "STRANDMON wing chair",
    );
    expect(await namesWith({ materials: ["leather"] })).toEqual([]);
  });

  it("knows two colours in one name and the colours of variants", async () => {
    expect(await namesWith({ colors: ["brown"] })).toContain(
      "STRANDMON wing chair",
    );
    expect(await namesWith({ colors: ["beige"] })).toContain(
      "STRANDMON wing chair",
    );
    expect(await namesWith({ colors: ["blue"] })).toEqual(["Three-seat sofa"]);
  });

  it("measures the longest outer side, without the cable", async () => {
    expect(await namesWith({ sizes: ["50"] })).toContain("RANARP work lamp");
    expect(await namesWith({ sizes: ["over-200"] })).toEqual([
      "EKTORP 3-seat sofa",
      "MALM bed frame with 2 storage boxes",
      "BILLY bookcase",
      "HEMNES day-bed with 3 drawers",
      "MAJGULL room darkening curtains, 1 pair",
    ]);
  });

  it("combines groups, price and stock", async () => {
    const { items } = await mockProductRepository.list({
      ...all,
      filters: filters({
        colors: ["white", "black"],
        inStock: true,
        minPrice: 1_000_000,
        maxPrice: 10_000_000,
      }),
      sort: "price-asc",
    });
    const prices = items.map(({ price }) => price.amount);
    expect(prices.length).toBeGreaterThan(2);
    expect(prices).toEqual(prices.toSorted((a, b) => a - b));
    expect(prices[0]).toBeGreaterThanOrEqual(1_000_000);
    expect(prices.at(-1)).toBeLessThanOrEqual(10_000_000);
    expect(items.every((item) => item.availability !== "out_of_stock")).toBe(
      true,
    );
  });

  it("counts what each choice would leave", async () => {
    const chosen = filters({ colors: ["white"], materials: ["wood"] });
    const facets = await mockProductRepository.facets({ filters: chosen });
    for (const { value, count } of facets.colors) {
      const { total } = await mockProductRepository.list({
        ...all,
        filters: { ...chosen, colors: [value] as ProductFilters["colors"] },
      });
      expect(count, value).toBe(total);
    }
    const inStock = await mockProductRepository.list({
      ...all,
      filters: { ...chosen, inStock: true },
    });
    expect(facets.inStock).toBe(inStock.total);
  });

  it("offers only what the list has", async () => {
    const { facets } = {
      facets: await mockProductRepository.facets({
        categoryIds: ["cat-lighting"],
        filters: filters({}),
      }),
    };
    expect(facets.colors.map(({ value }) => value)).not.toContain("green");
    expect(facets.categories).toHaveLength(1);
    const none = await mockProductRepository.facets({
      search: "دوچرخه",
      filters: filters({}),
    });
    expect(none).toEqual({
      price: null,
      colors: [],
      materials: [],
      sizes: [],
      categories: [],
      inStock: 0,
    });
  });
});
