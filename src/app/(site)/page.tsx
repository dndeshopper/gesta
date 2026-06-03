import { HeroSection } from "@/components/sections/hero";
import { ReviewsSection } from "@/components/sections/reviews";
import { PricingSection } from "@/components/sections/pricing";
import { ContactSection } from "@/components/sections/contact";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ReviewsSection />
      <PricingSection />
      <ContactSection />
    </>
  );
}
