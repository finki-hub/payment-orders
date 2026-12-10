import type { CreditPrice } from '@/lib/presets';

const WHOLE_NUMBER = /^\d{1,3}$/u;

// Participation: credits × price per credit, or null while the credits are
// not a whole number above zero.
export const participationTotal = (
  credits: string,
  price: CreditPrice | undefined,
): null | number => {
  const trimmed = credits.trim();

  if (price === undefined || !WHOLE_NUMBER.test(trimmed)) return null;

  const count = Number(trimmed);

  return count > 0 ? count * price.price : null;
};
