import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

const LOGO_IMAGE =
  "col-start-1 row-start-1 transition-opacity duration-200 motion-reduce:transition-none";

/** Shows the light logo, or the dark one while the header has `data-theme="light"`. */
export function SiteLogo() {
  return (
    <Link
      href="/"
      aria-label={`${SITE_CONFIG.name} — صفحه اصلی`}
      className="grid min-h-11 place-items-center rounded-md px-3 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Image
        src="/brand/logo.svg"
        alt=""
        width={128}
        height={16}
        priority
        className={`${LOGO_IMAGE} group-data-[theme=light]/header:opacity-0`}
      />
      <Image
        src="/brand/logo-dark.svg"
        alt=""
        width={128}
        height={16}
        loading="eager"
        className={`${LOGO_IMAGE} opacity-0 group-data-[theme=light]/header:opacity-100`}
      />
    </Link>
  );
}
