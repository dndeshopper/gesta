type RadarLeadInput = {
  nome: string;
  telefono?: string | null;
  note?: string | null;
  fonte?: string | null;
};

export function isRadarLead(fonte: string | null | undefined): boolean {
  if (!fonte) return false;
  return fonte.startsWith("radar-");
}

function parseNoteField(note: string | null | undefined, label: string): string | null {
  if (!note) return null;
  const re = new RegExp(`^${label}:\\s*(.+)$`, "im");
  const match = note.match(re);
  return match?.[1]?.trim() ?? null;
}

function greetingName(nome: string): string | null {
  const part = nome.split("—")[0]?.trim();
  if (!part || part === "Opportunità ID" || part === "Proprietario") return null;
  return part;
}

export function buildRadarContactMessage(lead: RadarLeadInput): string {
  const name = greetingName(lead.nome);
  const saluto = name ? `Buongiorno ${name}` : "Buongiorno";

  if (lead.fonte === "radar-interior-design") {
    const immobile = parseNoteField(lead.note ?? null, "Immobile");
    const locality = parseNoteField(lead.note ?? null, "Località");
    const link = parseNoteField(lead.note ?? null, "Link");

    return (
      `${saluto},\n\n` +
      `ho visto il suo annuncio${immobile ? ` "${immobile}"` : ""}` +
      `${locality ? ` in ${locality}` : ""}` +
      `${link ? ` (${link})` : ""}. ` +
      `Sono un professionista di interior design e home staging e credo di poterle offrire un supporto concreto per valorizzare l'immobile in vista della vendita.\n\n` +
      `Sarei disponibile per una breve consulenza gratuita. Preferisce essere richiamato o continuare qui su WhatsApp?\n\n` +
      `Cordiali saluti`
    );
  }

  if (lead.fonte === "radar-opportunita-ai") {
    return (
      `${saluto},\n\n` +
      `ho individuato la sua attività come opportunità compatibile con i servizi che offro. ` +
      `Sarei lieto di organizzare una breve consulenza gratuita per capire come possiamo collaborare.\n\n` +
      `Resto a disposizione.\n\nCordiali saluti`
    );
  }

  return (
    `${saluto},\n\n` +
    `la contatto in merito all'opportunità individuata dal Radar AI. ` +
    `Sarei disponibile per un breve confronto quando le è comodo.\n\nCordiali saluti`
  );
}

export function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("39") && digits.length >= 11) return digits;
  if (digits.startsWith("0")) return `39${digits.slice(1)}`;
  return `39${digits}`;
}

export function whatsappContactUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizePhoneForWhatsApp(phone)}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+39 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return phone;
}
