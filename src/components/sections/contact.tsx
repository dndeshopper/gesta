"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MotionSection, FadeUp } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";
import { SITE } from "@/lib/constants";

export function ContactSection() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Invio non riuscito");
      }
      setSent(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore di invio");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MotionSection id="contatti" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="Contatti"
          title="Parliamo del tuo progetto"
          description="Raccontaci la tua attività: ti rispondiamo entro 24 ore lavorative."
        />

        <div className="grid gap-12 lg:grid-cols-2">
          <FadeUp className="space-y-8">
            <p className="text-muted-foreground">
              Automatizza, organizza e fai crescere la tua attività con
              strumenti digitali su misura.
            </p>

            <ul className="space-y-5">
              <li className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                {SITE.address}
              </li>
              <li className="flex items-start gap-3 text-sm">
                <Phone className="mt-0.5 size-5 shrink-0 text-primary" />
                <a href={SITE.phoneHref} className="hover:text-primary">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <Mail className="mt-0.5 size-5 shrink-0 text-primary" />
                <a href={`mailto:${SITE.email}`} className="hover:text-primary">
                  {SITE.email}
                </a>
              </li>
            </ul>
          </FadeUp>

          <FadeUp>
            <Card className="border-border/80 bg-card/80">
              <CardHeader>
                <CardTitle>Richiedi preventivo</CardTitle>
                <CardDescription>
                  Compila il modulo: riceverai una risposta personalizzata.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sent ? (
                  <p className="rounded-lg bg-primary/10 p-4 text-sm text-primary">
                    Grazie! La tua richiesta è stata inviata. Ti contatteremo
                    presto.
                  </p>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nome</Label>
                        <Input id="name" name="name" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Telefono</Label>
                        <Input id="phone" name="phone" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="service">Servizio</Label>
                        <Input
                          id="service"
                          name="service"
                          placeholder="Es. Sito + AI"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Note</Label>
                      <Textarea id="notes" name="notes" rows={4} />
                    </div>
                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                    <Button
                      type="submit"
                      className="w-full gesta-glow"
                      disabled={loading}
                    >
                      {loading ? "Invio in corso..." : "Invia richiesta preventivo"}
                    </Button>
                  </form>
                )}
                <p className="mt-4 text-center text-xs text-muted-foreground">
                  Oppure scrivici su{" "}
                  <Link
                    href={SITE.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    WhatsApp
                  </Link>
                </p>
              </CardContent>
            </Card>
          </FadeUp>
        </div>
      </div>
    </MotionSection>
  );
}
