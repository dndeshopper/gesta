import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RocketBackground } from "@/components/rocket-background";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <RocketBackground />
      <div className="relative z-10">
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppFloat />
      </div>
    </>
  );
}
