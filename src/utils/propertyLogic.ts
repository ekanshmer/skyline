import type { FlatType, FlatUnit } from '../config/clientConfig';

export type FlatFilter = 'all' | 'available' | FlatType;

export interface AvailabilitySummary {
  total: number;
  available: number;
  sold: number;
  available2BHK: number;
  available3BHK: number;
}

export interface EnquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  preferredType: FlatType | 'Undecided';
  preferredFlat?: string;
  message: string;
}

export interface EnquiryValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof EnquiryFormValues, string>>;
}

export function filterFlats(flats: FlatUnit[], filter: FlatFilter): FlatUnit[] {
  switch (filter) {
    case 'available':
      return flats.filter((f) => f.status === 'available');
    case '2BHK':
      return flats.filter((f) => f.type === '2BHK');
    case '3BHK':
      return flats.filter((f) => f.type === '3BHK');
    case 'all':
    default:
      return flats;
  }
}

export function getAvailabilitySummary(flats: FlatUnit[]): AvailabilitySummary {
  let available = 0;
  let sold = 0;
  let available2BHK = 0;
  let available3BHK = 0;

  for (const flat of flats) {
    if (flat.status === 'available') {
      available += 1;
      if (flat.type === '2BHK') available2BHK += 1;
      if (flat.type === '3BHK') available3BHK += 1;
    } else {
      sold += 1;
    }
  }

  return {
    total: flats.length,
    available,
    sold,
    available2BHK,
    available3BHK,
  };
}

export function formatCurrency(
  amount: number,
  currencySymbol = '$',
  locale = 'en-US',
): string {
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${currencySymbol}${formatted}`;
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  brandName: string,
  flat: FlatUnit,
  currencySymbol = '$',
  locale = 'en-US',
): string {
  const digitsOnly = whatsappNumber.replace(/[^\d]/g, '');
  const priceText = formatCurrency(flat.price, currencySymbol, locale);
  const statusText = flat.status === 'available' ? 'Available' : 'Sold (waitlist inquiry)';
  const text = `Hello ${brandName} team, I would like to enquire about Flat ${flat.flatNumber} (Floor ${flat.floor}, ${flat.type}, ${flat.areaSqFt.toLocaleString(locale)} sq.ft, ${priceText}, Status: ${statusText}). Please share the brochure and viewing slots.`;
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(text)}`;
}

export function getNextRoomIndex(
  currentIndex: number,
  total: number,
  direction: 'next' | 'prev',
): number {
  if (total <= 0) return 0;
  if (direction === 'next') {
    return (currentIndex + 1) % total;
  }
  return (currentIndex - 1 + total) % total;
}

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryValidationResult {
  const errors: Partial<Record<keyof EnquiryFormValues, string>> = {};

  const trimmedName = values.fullName.trim();
  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const trimmedEmail = values.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = values.phone.replace(/[^\d]/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid phone number (at least 7 digits).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
