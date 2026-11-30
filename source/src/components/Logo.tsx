import Link from "next/link";
import { BRAND } from "@/config/brand";

// Serif bridal wordmark; the blue full stop nods to sister studio BUK Design Co.
export function Logo({ href = "/", small = false }: { href?: string; small?: boolean }) {
  return (
    <Link href={href} className={`wordmark no-underline ${small ? "text-2xl" : "text-3xl"}`} aria-label={`${BRAND.name} ${BRAND.sub} home`}>
      <span className="w">{BRAND.name}<span className="dot !tracking-normal">.</span></span>
      <span className="s">{BRAND.sub}</span>
    </Link>
  );
}
