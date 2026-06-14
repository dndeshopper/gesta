import { CircularTestimonials } from "@/components/ui/circular-testimonials";
import { TESTIMONIALS } from "@/site-templates/marco-posata/content";
import { Reveal } from "@/site-templates/marco-posata/motion";

export function TestimonialsSection() {
  return (
    <section id="testimonianze" className="scroll-mt-24 border-t border-white/[0.06] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <Reveal className="text-center">
          <p className="mp-section-label">Voci</p>
          <h2 className="mp-display mt-4 text-4xl text-white">Esperienze dei clienti</h2>
        </Reveal>
        <Reveal className="mt-12 flex justify-center">
          <CircularTestimonials
            testimonials={TESTIMONIALS}
            colors={{
              name: "#c9a86a",
              designation: "rgba(245,240,234,0.45)",
              testimony: "#f5f0ea",
              arrowBackground: "#0a0a0a",
              arrowForeground: "#c9a86a",
              arrowHoverBackground: "#c9a86a",
            }}
            fontSizes={{ name: "1.25rem", quote: "1.35rem" }}
          />
        </Reveal>
      </div>
    </section>
  );
}
