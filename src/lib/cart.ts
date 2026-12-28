import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, carts } from "@/db/schema";

export const CART_COOKIE = "brava_cart";

export async function readCartId(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

/** Only callable inside a Server Action or Route Handler (writes a cookie). */
export async function ensureCartId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;

  if (existing) {
    await db.insert(carts).values({ id: existing }).onConflictDoNothing();
    return existing;
  }

  const id = randomUUID();
  await db.insert(carts).values({ id }).onConflictDoNothing();
  store.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return id;
}

export async function clearCart(cartId: string | null) {
  if (!cartId) return;
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
}

export async function findCartLine(cartId: string, productId: number, color: string | null, size: string | null) {
  const rows = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
  return (
    rows.find(
      (row) =>
        row.productId === productId &&
        (row.color ?? null) === (color ?? null) &&
        (row.size ?? null) === (size ?? null),
    ) ?? null
  );
}

export async function cartSubtotalCents(cartId: string | null): Promise<number> {
  if (!cartId) return 0;
  const [row] = await db
    .select({
      total: sql<number>`coalesce(sum(${cartItems.quantity} * (select price_cents from products where products.id = ${cartItems.productId})), 0)::int`,
    })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
  return row?.total ?? 0;
}
