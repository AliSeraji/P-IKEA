import {
  Bath,
  BedDouble,
  Blinds,
  CookingPot,
  Flower2,
  Lamp,
  LayoutGrid,
  Library,
  Sofa,
  type LucideIcon,
} from "lucide-react";

// Stand-ins until categories have their own images (`Category.image`).
const ICONS: Record<string, LucideIcon> = {
  "cat-furniture": Sofa,
  "cat-bedroom": BedDouble,
  "cat-kitchen": CookingPot,
  "cat-storage": Library,
  "cat-lighting": Lamp,
  "cat-decoration": Flower2,
  "cat-textiles": Blinds,
  "cat-bathroom": Bath,
};

export function CategoryIcon({
  categoryId,
  className,
}: {
  categoryId: string;
  className?: string;
}) {
  const Icon = ICONS[categoryId] ?? LayoutGrid;
  return <Icon aria-hidden strokeWidth={1.5} className={className} />;
}
