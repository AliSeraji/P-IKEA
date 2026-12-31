import { Heart } from "lucide-react";
import { CategoryTiles } from "@/components/common/category-tiles";
import { LightPage } from "@/components/layout/light-page";
import { FavoritesList } from "@/features/favorites/components/favorites-list";
import {
  FAVORITES_LABEL,
  FAVORITES_PATH,
} from "@/features/favorites/favorites";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page(FAVORITES_LABEL),
  description: "کالاهایی که با دکمه قلب ذخیره کرده‌اید، یک‌جا.",
  path: FAVORITES_PATH,
  noindex: true,
});

function NoFavorites() {
  return (
    <>
      <div className="flex flex-col items-center gap-[12px] py-[40px] text-center md:py-[56px]">
        <Heart
          aria-hidden
          strokeWidth={1.25}
          className="size-[48px] text-muted-foreground"
        />
        <p className="text-[18px]/[28px] font-bold">
          هنوز کالایی ذخیره نکرده‌اید
        </p>
        <p className="max-w-[400px] text-[14px]/[26px] text-muted-foreground">
          در صفحه هر کالا روی قلب بزنید تا اینجا بماند و راحت‌تر پیدایش کنید.
        </p>
      </div>
      <CategoryTiles />
    </>
  );
}

export default function FavoritesPage() {
  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 pt-5 pb-12 md:px-6 md:pt-8 md:pb-20">
        <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
          {FAVORITES_LABEL}
        </h1>
        <FavoritesList emptyContent={<NoFavorites />} />
      </div>
    </LightPage>
  );
}
