"use client";

import { CircularTestimonials } from "@/components/ui/circular-testimonials";
import type { Testimonial } from "@/components/ui/circular-testimonials";
import { SectionHeading } from "@/components/section-heading";

const reviews: Testimonial[] = [
  {
    quote:
      "GESTA ha messo online il mio locale in pochi giorni. Sito chiaro, prenotazioni automatiche e più clienti ogni settimana. Consigliatissimi.",
    name: "Simone V.",
    designation: "Barbiere — Forlì",
    src: "https://images.unsplash.com/photo-1512316609839-ce289d3eba0a?q=80&w=1368&auto=format&fit=crop",
  },
  {
    quote:
      "Professionalità e chiarezza sui costi. Automazioni utili e assistenza rapida su WhatsApp. Finalmente il digitale funziona per la mia attività.",
    name: "Laura R.",
    designation: "Centro estetico — Cesena",
    src: "https://images.unsplash.com/photo-1628749528992-f5702133b686?q=80&w=1368&auto=format&fit=crop",
  },
  {
    quote:
      "Più richieste qualificate dal sito senza perdere tempo sulle stesse domande. Un partner affidabile per chi vuole crescere sul territorio.",
    name: "Andrea P.",
    designation: "Studio professionale — Ravenna",
    src: "https://images.unsplash.com/photo-1524267213992-b76e8577d046?q=80&w=1368&auto=format&fit=crop",
  },
];

export function ReviewsSection() {
  return (
    <section id="recensioni" className="relative py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Recensioni"
          title="Chi si è già affidato a noi"
          description="Storie reali di attività locali che hanno scelto GESTA per crescere online."
        />

        <div className="flex justify-center">
          <CircularTestimonials
            testimonials={reviews}
            autoplay
            colors={{
              name: "#fafafa",
              designation: "#a3a3a3",
              testimony: "#e5e5e5",
              arrowBackground: "hsl(180 51% 40%)",
              arrowForeground: "#141416",
              arrowHoverBackground: "hsl(166 68% 48%)",
            }}
            fontSizes={{
              name: "1.75rem",
              designation: "1rem",
              quote: "1.125rem",
            }}
          />
        </div>
      </div>
    </section>
  );
}
