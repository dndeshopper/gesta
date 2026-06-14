import Link from "next/link";
import { Instagram, Linkedin } from "lucide-react";
import type { SiteSocial } from "@/lib/data/site-content";
import { BrandLogo } from "@/site-templates/marco-posata/BrandLogo";
import { FOOTER_NAV } from "@/site-templates/marco-posata/content";
export type FooterSectionProps = {
  businessName: string;
  social: SiteSocial;
};

export function FooterSection({ businessName, social }: FooterSectionProps) {
  return (
    <footer className="border-t border-[#c9a86a]/15 py-14">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 sm:grid-cols-3 lg:px-10">
        <div>
          <div className="scale-[0.55] origin-left">
            <BrandLogo size="compact" />
          </div>          <p className="mt-5 text-[11px] font-light text-white/35">
            © {new Date().getFullYear()} {businessName}
          </p>
        </div>
        <div>
          <p className="mp-section-label">Navigazione</p>
          <ul className="mt-4 space-y-2 text-xs font-light text-white/45">
            {FOOTER_NAV.map(({ href, label }) => (
              <li key={label}>
                <a href={href} className="hover:text-[#c9a86a]">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mp-section-label">Social</p>
          <div className="mt-4 flex gap-4">
            {social.instagram && (
              <Link
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/40 hover:text-[#c9a86a]"
              >
                <Instagram className="size-5" />
              </Link>
            )}
            {social.linkedin && (
              <Link
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/40 hover:text-[#c9a86a]"
              >
                <Linkedin className="size-5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
