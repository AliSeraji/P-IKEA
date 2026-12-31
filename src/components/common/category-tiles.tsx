import { toNavCategories } from "@/components/layout/nav-types";
import { getCategories } from "@/lib/data/categories";
import { CategoryTile } from "./category-tile";

/** All categories in one block, for pages that have nothing else to show. */
export async function CategoryTiles() {
  return (
    <section className="flex flex-col gap-[16px]">
      <h2 className="text-[16px]/[24px] font-bold md:text-[18px]/[28px]">
        دسته‌بندی‌ها
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {toNavCategories(await getCategories()).map((category) => (
          <li key={category.id}>
            <CategoryTile {...category} />
          </li>
        ))}
      </ul>
    </section>
  );
}
