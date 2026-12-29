import { cn } from "@/lib/utils";

// The popular row, and the category rows below `lg`: a row runs across the whole screen and shows `--row-cards` whole cards plus 80% of the next one, cut off by the screen's edge, so
// people see that it scrolls. From `lg` up the first card lines up with the header's menu icon, and
// the gap is the Figma one (56px on its 1728px wide frame). The gap must be at least 1px more than
// the inset, otherwise a sliver of the previous card shows at the start edge after scrolling.
// 125rem and 160rem are 2000 and 2560px: Tailwind sorts px breakpoints before its own rem ones.
export const ROW = {
  list: "[--row-cards:1] [--row-gap:17px] [--row-header-gap:1rem] sm:[--row-cards:2] md:[--row-cards:3] lg:[--row-gap:max(37px,3.24cqw)] lg:[--row-header-gap:1.8rem] lg:[--row-inset:36px] lg:[--row-title-inset:1.5rem] xl:[--row-cards:4] min-[125rem]:[--row-cards:5] min-[160rem]:[--row-cards:6]",
  item: "w-[calc((100cqw-var(--row-inset)-var(--row-cards)*var(--row-gap))/(var(--row-cards)+0.8))]",
  imageSizes:
    "(min-width: 2560px) 12vw, (min-width: 2000px) 15vw, (min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 53vw",
};

// Category rows from `lg` up (Figma `2012:51`): whole cards only, between side margins of 196px on the
// 1728px wide frame. The 4px inset leaves room for focus rings; the margin is that much smaller.
export const LIGHT_ROW = {
  list: cn(
    ROW.list,
    "lg:mx-[calc(11.34%-4px)] lg:w-auto lg:[--row-gap:max(24px,4.17cqw)] lg:[--row-inset:4px] lg:[--row-title-inset:24px]",
  ),
  item: cn(
    ROW.item,
    "lg:w-[calc((100cqw-2*var(--row-inset)-(var(--row-cards)-1)*var(--row-gap))/var(--row-cards))]",
  ),
  imageSizes:
    "(min-width: 2560px) 11vw, (min-width: 2000px) 14vw, (min-width: 1280px) 17vw, (min-width: 1024px) 24vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 53vw",
};
