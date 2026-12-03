import { siteData } from '../data/siteData';

export interface LeadPayload {
  fullName: string;
  brandUrl: string;
  email: string;
  phone: string;
  budget: string;
  selectedPackage: string;
  goals: string;
  consent: boolean;
  honeypot: string;
}

export interface SubmitLeadResult {
  ok: boolean;
  mode: 'endpoint' | 'fallback' | 'spam-filtered';
  whatsappUrl: string;
  calendlyUrl: string;
}

function getFormEndpoint(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const raw = env.NEXT_PUBLIC_FORM_ENDPOINT || env.VITE_FORM_ENDPOINT || '';
  return raw.trim();
}

export function getCalendlyUrl(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const raw =
    env.NEXT_PUBLIC_CALENDLY_URL ||
    env.VITE_CALENDLY_URL ||
    siteData.brand.calendlyUrl;
  return raw.trim() || siteData.brand.calendlyUrl;
}

export function buildLeadCalendlyUrl(
  payload?: Partial<LeadPayload>,
  options?: { inline?: boolean }
): string {
  const url = new URL(getCalendlyUrl());
  url.searchParams.set('hide_gdpr_banner', '1');
  url.searchParams.set('background_color', 'ffffff');
  url.searchParams.set('text_color', '190b28');
  url.searchParams.set('primary_color', 'e62e7a');

  if (options?.inline && typeof window !== 'undefined') {
    url.searchParams.set('embed_domain', window.location.hostname || siteData.brand.domain);
    url.searchParams.set('embed_type', 'Inline');
  }

  if (payload?.fullName?.trim()) {
    url.searchParams.set('name', payload.fullName.trim());
  }
  if (payload?.email?.trim()) {
    url.searchParams.set('email', payload.email.trim());
  }

  const contextNotes = [
    payload?.brandUrl ? `Brand: ${payload.brandUrl.trim()}` : '',
    payload?.selectedPackage ? `Plan: ${payload.selectedPackage}` : '',
    payload?.budget ? `Budget: ${payload.budget}` : '',
    payload?.phone ? `Phone: ${payload.phone.trim()}` : '',
    payload?.goals ? `Goals: ${payload.goals.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  if (contextNotes) {
    url.searchParams.set('a1', contextNotes);
  }

  return url.toString();
}

export function getWhatsAppNumber(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const raw =
    env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    env.VITE_WHATSAPP_NUMBER ||
    siteData.brand.whatsappNumber;
  return raw.replace(/[^0-9]/g, '') || siteData.brand.whatsappNumber;
}

export function buildLeadWhatsAppUrl(payload: LeadPayload): string {
  const phone = getWhatsAppNumber();
  const lines = [
    `Hi ${siteData.brand.name} team, I'd like to book a Free Growth Call.`,
    `Name: ${payload.fullName}`,
    `Brand / URL: ${payload.brandUrl}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Monthly Meta Budget: ${payload.budget}`,
    `Package Interest: ${payload.selectedPackage}`,
    payload.goals ? `Stage & Goals: ${payload.goals}` : '',
  ].filter(Boolean);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function submitLead(payload: LeadPayload): Promise<SubmitLeadResult> {
  const whatsappUrl = buildLeadWhatsAppUrl(payload);
  const calendlyUrl = buildLeadCalendlyUrl(payload, { inline: true });

  // Honeypot spam filter: pretend success silently without forwarding
  if (payload.honeypot.trim().length > 0) {
    return {
      ok: true,
      mode: 'spam-filtered',
      whatsappUrl,
      calendlyUrl,
    };
  }

  const endpoint = getFormEndpoint();
  if (!endpoint) {
    return {
      ok: true,
      mode: 'fallback',
      whatsappUrl,
      calendlyUrl,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        source: siteData.brand.domain,
        submittedAt: new Date().toISOString(),
        ...payload,
      }),
    });

    if (!response.ok) {
      return {
        ok: true,
        mode: 'fallback',
        whatsappUrl,
        calendlyUrl,
      };
    }

    return {
      ok: true,
      mode: 'endpoint',
      whatsappUrl,
      calendlyUrl,
    };
  } catch {
    // Fallback ensures zero leads are ever lost if endpoint is unreachable
    return {
      ok: true,
      mode: 'fallback',
      whatsappUrl,
      calendlyUrl,
    };
  }
}
