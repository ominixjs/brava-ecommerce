"use client";

import { useEffect, useState } from "react";
import { getProductById, type Product } from "./data";

// Sacola 100% no navegador (site estático, sem banco nem servidor).
const CART_KEY = "brava_cart_v1";
const CART_EVENT = "brava-cart-change";

export type CartLine = {
  id: string;
  productId: number;
  color: string | null;
  size: string | null;
  quantity: number;
};

export type ResolvedCartLine = CartLine & { product: Product };

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        typeof line === "object" &&
        line !== null &&
        typeof (line as CartLine).id === "string" &&
        typeof (line as CartLine).productId === "number" &&
        typeof (line as CartLine).quantity === "number" &&
        getProductById((line as CartLine).productId) !== null,
    );
  } catch {
    return [];
  }
}

function writeCart(lines: CartLine[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function resolveCartLines(lines: CartLine[]): ResolvedCartLine[] {
  return lines.flatMap((line) => {
    const product = getProductById(line.productId);
    return product ? [{ ...line, product }] : [];
  });
}

export function addToCart(
  productId: number,
  color: string | null,
  size: string | null,
  quantity: number,
): { ok: boolean; message: string } {
  const product = getProductById(productId);
  if (!product) return { ok: false, message: "Produto não encontrado." };

  const lines = readCart();
  const existing = lines.find(
    (line) =>
      line.productId === productId &&
      (line.color ?? null) === (color ?? null) &&
      (line.size ?? null) === (size ?? null),
  );
  const amount = clamp(Math.trunc(quantity) || 1, 1, 10);

  if (existing) {
    existing.quantity = clamp(existing.quantity + amount, 1, 20);
  } else {
    lines.push({
      id: `${productId}-${color ?? ""}-${size ?? ""}-${Date.now()}`,
      productId,
      color,
      size,
      quantity: amount,
    });
  }
  writeCart(lines);
  return { ok: true, message: "Adicionado à sacola." };
}

export function setCartQuantity(lineId: string, quantity: number) {
  const lines = readCart();
  if (!Number.isFinite(quantity) || quantity < 1) {
    writeCart(lines.filter((line) => line.id !== lineId));
    return;
  }
  writeCart(
    lines.map((line) =>
      line.id === lineId
        ? { ...line, quantity: clamp(Math.trunc(quantity), 1, 20) }
        : line,
    ),
  );
}

export function removeCartLine(lineId: string) {
  writeCart(readCart().filter((line) => line.id !== lineId));
}

export function clearCart() {
  writeCart([]);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotalCents(lines: ResolvedCartLine[]): number {
  return lines.reduce(
    (total, line) => total + line.product.priceCents * line.quantity,
    0,
  );
}

/** Sacola reativa: lê do localStorage e atualiza ao mudar (mesma aba ou outra). */
export function useCart(): { lines: ResolvedCartLine[]; count: number; loaded: boolean } {
  const [rawLines, setRawLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setRawLines(readCart());
      setLoaded(true);
    };
    refresh();
    window.addEventListener(CART_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CART_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return {
    lines: resolveCartLines(rawLines),
    count: cartCount(rawLines),
    loaded,
  };
}
