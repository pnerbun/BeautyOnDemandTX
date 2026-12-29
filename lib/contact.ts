// Shared by the contact form (client) and /api/contact (server). Keep free of
// server-only imports.

export const serviceOptions = [
  "Bridal Hair",
  "Bridal Makeup",
  "Bridesmaid Hair",
  "Bridesmaid Makeup",
  "Trial Session",
  "Engagement Shoot",
];

export const guestCountOptions = [
  { value: "1", label: "Just the bride" },
  { value: "2-4", label: "2–4 people" },
  { value: "5-8", label: "5–8 people" },
  { value: "9+", label: "9+ people" },
];

// Hidden field that people never see. The name is deliberately meaningless so
// browser autofill leaves it alone.
export const TRAP_FIELD = "bod_ref";

export const MIN_FILL_MS = 3000;

export interface ContactFormData {
  name: string;
  email: string;
  weddingDate: string;
  venue: string;
  guestCount: string;
  services: string[];
  message: string;
}

type ParseResult =
  | { ok: true; data: ContactFormData }
  | { ok: false; error: string; spam?: string };

const LIMITS = { name: 100, email: 254, venue: 200, message: 5000 };

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

// The name is echoed in the confirmation email, so a link in it would let a
// bot send its own link to strangers from our domain.
const LINK_RE =
  /:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|ru|xyz|info|biz|shop|top|link|site|online)\b/i;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const singleLine = (v: unknown) => text(v).replace(/\s+/g, " ");

export function parseContactSubmission(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Invalid submission." };
  }
  const b = body as Record<string, unknown>;

  // Spam checks return a visible error rather than a fake success, so a real
  // person caught by mistake knows to retry or email instead.
  if (text(b[TRAP_FIELD])) {
    return {
      ok: false,
      spam: "trap field filled",
      error: "We couldn't send your inquiry. Please email elizabethnerbun@gmail.com directly.",
    };
  }
  if (typeof b.elapsedMs !== "number" || !(b.elapsedMs >= MIN_FILL_MS)) {
    return {
      ok: false,
      spam: "submitted too fast or without timing",
      error: "That was quick! Please wait a few seconds and press Send again.",
    };
  }

  const name = singleLine(b.name);
  const email = text(b.email);
  const venue = singleLine(b.venue);
  const message = text(b.message);
  const weddingDate = text(b.weddingDate);
  const guestCount = text(b.guestCount);

  if (!name || !email) {
    return { ok: false, error: "Name and email are required." };
  }
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (name.length > LIMITS.name || LINK_RE.test(name)) {
    return { ok: false, error: "Please enter just your name in the name field." };
  }
  if (venue.length > LIMITS.venue) {
    return { ok: false, error: "Please shorten the venue / location." };
  }
  if (message.length > LIMITS.message) {
    return { ok: false, error: "Please shorten your message to 5,000 characters or fewer." };
  }
  if (weddingDate && !/^\d{4}-\d{2}-\d{2}$/.test(weddingDate)) {
    return { ok: false, error: "Please enter a valid wedding date." };
  }
  if (guestCount && !guestCountOptions.some((o) => o.value === guestCount)) {
    return { ok: false, error: "Please choose the number of people from the list." };
  }

  const submitted = Array.isArray(b.services) ? b.services : [];
  const services = serviceOptions.filter((s) => submitted.includes(s));

  return {
    ok: true,
    data: { name, email, weddingDate, venue, guestCount, services, message },
  };
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
