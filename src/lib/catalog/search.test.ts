import { describe, expect, it } from "vitest";
import categories from "@/mocks/categories.json";
import { mockProductRepository } from "@/lib/repositories/mock/product-repository";
import { matchesName, normalizeSearchText, searchTokens } from "./search";

async function namesFor(search: string) {
  const { items } = await mockProductRepository.list({
    search,
    page: 1,
    pageSize: 200,
  });
  return items.map(({ name }) => name.fa);
}

async function totalFor(search: string) {
  return (await namesFor(search)).length;
}

describe("search text", () => {
  it("gives one spelling to Arabic letters, accents, digits and half spaces", () => {
    expect(normalizeSearchText("كتابخانه‌ي  چوبي")).toBe("کتابخانه ی چوبی");
    expect(normalizeSearchText("آینه‌ۀ POÄNG ۳۶۵+")).toBe("اینه ه poang 365+");
  });

  it("leaves out words that fit every product and plural endings", () => {
    expect(searchTokens("خرید کمد ایکیا")).toEqual(["کمد"]);
    expect(searchTokens("صندلی‌ها")).toEqual(["صندلی"]);
    expect(searchTokens("IKEA")).toEqual([]);
    expect(searchTokens(" ؟!، ")).toBeNull();
  });
});

describe("product search", () => {
  it("finds a product by its Persian name, English name, series and article number", async () => {
    for (const search of [
      "poang",
      "POÄNG",
      "armchair poäng",
      "صندلی راحتی poang",
    ]) {
      expect((await namesFor(search))[0], search).toBe("صندلی راحتی POÄNG");
    }
    expect(await namesFor("806.289.45")).toEqual(["مبل تک‌نفره STRANDMON"]);
    expect(await namesFor("۸۰۶۲۸۹۴۵")).toEqual(["مبل تک‌نفره STRANDMON"]);
  });

  it("doesn't mind whether words are joined, apart or typed with Arabic letters", async () => {
    const expected = await namesFor("تک‌نفره");
    expect(expected.length).toBeGreaterThan(1);
    expect(await namesFor("تک نفره")).toEqual(expected);
    expect((await namesFor("تکنفره")).toSorted()).toEqual(expected.toSorted());

    expect(await totalFor("ماهی تابه")).toBe(2);
    expect(await totalFor("ماهیتابه")).toBe(2);
    expect(await totalFor("اینه")).toBe(await totalFor("آینه"));
    expect(await totalFor("صندلي")).toBe(await totalFor("صندلی"));
    expect(await totalFor("صندلیها")).toBe(await totalFor("صندلی"));
  });

  it("needs every word", async () => {
    const names = await namesFor("چراغ رومیزی");
    expect(names[0]).toBe("چراغ رومیزی FADO");
    expect(names.every((name) => name.includes("چراغ"))).toBe(true);
    expect(await totalFor("چراغ ماهیتابه")).toBe(0);
    expect(await totalFor("دوچرخه")).toBe(0);
  });

  it("puts names first and doesn't find words inside other words", async () => {
    const names = await namesFor("مبل");
    expect(names[0]).toContain("مبل");
    expect(names).not.toContain("میز تلویزیون کم‌ارتفاع");
    expect(await namesFor("میز")).not.toContain("چراغ رومیزی FADO");
  });

  it("finds a whole category by its name, and everything for the brand", async () => {
    expect(await totalFor("روشنایی")).toBe(16);
    expect(await totalFor("ایکیا")).toBe(128);
    expect(await totalFor("!!!")).toBe(0);
  });

  it("finds every product by its own Persian and English name", async () => {
    const { items } = await mockProductRepository.list({
      page: 1,
      pageSize: 200,
    });
    for (const { name } of items) {
      expect(await namesFor(name.fa), name.fa).toContain(name.fa);
      expect(await namesFor(name.en), name.en).toContain(name.fa);
    }
  });

  it("suggests categories by the start of a word", () => {
    const matching = (search: string) =>
      categories
        .filter(({ name }) => matchesName(name, searchTokens(search) ?? []))
        .map(({ name }) => name.fa);
    expect(matching("مبل")).toEqual(["مبلمان"]);
    expect(matching("خواب")).toEqual(["اتاق خواب"]);
    expect(matching("ایکیا")).toEqual([]);
  });
});
