import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

export function SiteLogo() {
  return (
    <Link
      href="/"
      aria-label={`${SITE_CONFIG.name} — صفحه اصلی`}
      className="grid min-h-11 place-items-center rounded-md px-3 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Image src="/brand/logo.svg" alt="" width={128} height={16} priority />
    </Link>
  );
}
