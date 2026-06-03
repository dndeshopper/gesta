import Link from "next/link";
import { GestaLogo } from "@/components/logo";
import { NAV_LINKS, SITE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-4">
          <Link
            href="/"
            aria-label={SITE.name}
            className="inline-flex transition-transform duration-200 hover:scale-[1.03]"
          >
            <GestaLogo className="h-11 w-auto" />
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            {SITE.description}
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Navigazione</p>
          <ul className="space-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Contatti</p>
          <p>{SITE.address}</p>
          <p>{SITE.hours}</p>
          <a href={SITE.phoneHref} className="block hover:text-primary">
            {SITE.phone}
          </a>
          <a href={`mailto:${SITE.email}`} className="block hover:text-primary">
            {SITE.email}
          </a>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {SITE.name} — Web agency per attività locali
      </div>
    </footer>
  );
}
