import Link from "next/link";
import { BRAND } from "@/config/brand";

// Airy serif BUK with a script "Bridal Co." beneath.
export function Logo({ href = "/", small = false }: { href?: string; small?: boolean }) {
  return (
    <Link href={href} className={`wordmark no-underline ${small ? "text-[26px]" : "text-[34px]"}`} aria-label={`${BRAND.name} ${BRAND.sub} home`}>
      <span className="w">{BRAND.name}</span>
      <span className="s">{BRAND.sub}</span>
    </Link>
  );
}
