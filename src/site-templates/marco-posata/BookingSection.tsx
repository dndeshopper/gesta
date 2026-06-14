import { Diamond, MapPin, Video } from "lucide-react";
import { TenantBookingForm } from "@/components/site/tenant-booking-form";
import { Reveal, RevealItem, RevealStagger } from "@/site-templates/marco-posata/motion";

const BOOKING_TYPES = [
  { icon: Video, title: "Consulenza Online", desc: "45 min via video call" },
  { icon: Diamond, title: "Consulenza in Studio", desc: "Incontro presso lo studio" },
  { icon: MapPin, title: "Sopralluogo", desc: "Visita sul posto con misure" },
] as const;

export type BookingSectionProps = {
  siteSlug: string;
  availabilityHint?: string | null;
};

export function BookingSection({ siteSlug, availabilityHint }: BookingSectionProps) {
  return (
    <section id="prenota" className="scroll-mt-24 border-t border-white/[0.06] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mp-section-label">Modulo · Booking</p>
          <h2 className="mp-display mt-4 text-4xl text-white">Scegli la tua consulenza</h2>
        </Reveal>
        <RevealStagger className="mt-12 grid gap-4 md:grid-cols-3">
          {BOOKING_TYPES.map(({ icon: Icon, title, desc }) => (
            <RevealItem key={title}>
              <div className="mp-glass h-full p-8 text-center transition hover:border-[#c9a86a]/45 hover:shadow-[0_0_40px_rgba(201,168,106,0.12)]">
                <Icon className="mx-auto size-6 text-[#c9a86a]" strokeWidth={1.25} />
                <h3 className="mt-5 text-sm font-medium uppercase tracking-[0.12em] text-white">{title}</h3>
                <p className="mt-2 text-xs font-light text-white/45">{desc}</p>
              </div>
            </RevealItem>
          ))}
        </RevealStagger>
        <Reveal className="mp-form-dark mx-auto mt-14 max-w-xl border border-[#c9a86a]/20 bg-black/50 p-8">
          <TenantBookingForm
            siteSlug={siteSlug}
            availabilityHint={availabilityHint}
            variant="luxury"
          />
        </Reveal>
      </div>
    </section>
  );
}
