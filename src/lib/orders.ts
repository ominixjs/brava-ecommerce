"use client";

// Pedidos e newsletter salvos só neste navegador (site estático, sem banco).
// Pagamento: ver src/lib/payments.ts (cartão em modo demonstração, Pix via
// BR Code quando a chave estiver configurada). Sem envio de e-mail.
import type { PaymentDetails } from "./payments";
const ORDERS_KEY = "brava_orders_v1";
const NEWSLETTER_KEY = "brava_newsletter_v1";

export type StoredOrderItem = {
  productId?: number;
  name: string;
  slug: string;
  imageUrl: string;
  priceCents: number;
  quantity: number;
  color: string | null;
  size: string | null;
};

export type StoredOrder = {
  code: string;
  customerName: string;
  email: string;
  phone: string;
  zip: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  shippingMethod: string;
  paymentMethod: string;
  notes: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  /** aguardando_pagamento | pagamento_aprovado | em_analise | cancelado (legado: confirmado) */
  status: string;
  /** Detalhes seguros do pagamento (bandeira/últimos 4/parcelas, vencimento). */
  payment?: PaymentDetails;
  createdAt: string;
  items: StoredOrderItem[];
};

function readOrders(): Record<string, StoredOrder> {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, StoredOrder>)
      : {};
  } catch {
    return {};
  }
}

export function saveOrder(order: StoredOrder) {
  const orders = readOrders();
  orders[order.code] = order;
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function getOrder(code: string): StoredOrder | null {
  return readOrders()[code] ?? null;
}

/** Atualiza status/pagamento de um pedido salvo e devolve a versão nova. */
export function updateOrder(
  code: string,
  patch: Partial<Pick<StoredOrder, "status" | "payment">>,
): StoredOrder | null {
  const orders = readOrders();
  const current = orders[code];
  if (!current) return null;
  const updated = { ...current, ...patch };
  orders[code] = updated;
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return updated;
}

export function generateOrderCode(): string {
  const bytes = new Uint8Array(3);
  window.crypto.getRandomValues(bytes);
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `BRV-${hex.toUpperCase()}`;
}

export function subscribeNewsletter(email: string): { ok: boolean; message: string } {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, message: "Informe um e-mail válido." };
  }
  try {
    const raw = window.localStorage.getItem(NEWSLETTER_KEY);
    const emails: string[] = raw ? (JSON.parse(raw) as string[]) : [];
    if (!emails.includes(email)) {
      emails.push(email);
      window.localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(emails));
    }
  } catch {
    // localStorage indisponível: mantém a mesma resposta visual.
  }
  return { ok: true, message: "Cadastro feito. Você recebe novidades antes de todos." };
}
