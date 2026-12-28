const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});

export function formatPrice(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "—";
  return priceFormatter.format(cents / 100);
}

export function formatInstallments(cents: number): string {
  const value = Math.floor(cents / 10) / 10;
  return `ou 10x de ${priceFormatter.format(value)}`;
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 29900;
export const STANDARD_SHIPPING_CENTS = 2490;
export const EXPRESS_SHIPPING_CENTS = 3990;

export function shippingCentsFor(subtotalCents: number, method: string): number {
  if (subtotalCents <= 0) return 0;
  if (method === "express") return EXPRESS_SHIPPING_CENTS;
  if (subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) return 0;
  return STANDARD_SHIPPING_CENTS;
}

export function discountPercent(priceCents: number, compareAtCents: number | null): number | null {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}
