"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orderItems, orders, products, subscribers } from "@/db/schema";
import { clearCart, ensureCartId, findCartLine, readCartId } from "@/lib/cart";
import { getCartLines } from "@/lib/data";
import { shippingCentsFor } from "@/lib/format";

export type CartActionState = { ok: boolean; message: string } | null;

const text = (value: FormDataEntryValue | null) => {
  const raw = typeof value === "string" ? value.trim() : "";
  return raw.length ? raw : null;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export async function addToCartAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = Number(formData.get("productId"));
  const color = text(formData.get("color"));
  const size = text(formData.get("size"));
  const quantity = clamp(Number(formData.get("quantity") ?? 1) || 1, 1, 10);

  if (!Number.isInteger(productId) || productId <= 0) {
    return { ok: false, message: "Não conseguimos identificar o produto." };
  }

  const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  if (!product) return { ok: false, message: "Produto não encontrado." };

  const cartId = await ensureCartId();
  const existing = await findCartLine(cartId, productId, color, size);

  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: clamp(existing.quantity + quantity, 1, 20) })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({ cartId, productId, color, size, quantity });
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Adicionado à sacola." };
}

export async function setQuantityAction(formData: FormData) {
  const itemId = Number(formData.get("itemId"));
  const quantity = Number(formData.get("quantity"));
  const cartId = await readCartId();
  if (!cartId || !Number.isInteger(itemId)) return;

  if (!Number.isFinite(quantity) || quantity < 1) {
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  } else {
    await db
      .update(cartItems)
      .set({ quantity: clamp(Math.trunc(quantity), 1, 20) })
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  }

  revalidatePath("/carrinho");
  revalidatePath("/checkout");
  revalidatePath("/", "layout");
}

export async function removeItemAction(formData: FormData) {
  const itemId = Number(formData.get("itemId"));
  const cartId = await readCartId();
  if (!cartId || !Number.isInteger(itemId)) return;

  await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));

  revalidatePath("/carrinho");
  revalidatePath("/checkout");
  revalidatePath("/", "layout");
}

export type NewsletterState = { ok: boolean; message: string } | null;

export async function subscribeAction(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const email = text(formData.get("email"));
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, message: "Informe um e-mail válido." };
  }

  await db.insert(subscribers).values({ email }).onConflictDoNothing();
  return { ok: true, message: "Cadastro feito. Você recebe novidades antes de todos." };
}

export type CheckoutState = { errors: Record<string, string> } | null;

const required: Array<[string, string]> = [
  ["customerName", "Informe seu nome completo."],
  ["email", "Informe um e-mail válido."],
  ["zip", "Informe o CEP."],
  ["street", "Informe a rua."],
  ["number", "Informe o número."],
  ["city", "Informe a cidade."],
  ["state", "Informe o estado."],
];

export async function placeOrderAction(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const values: Record<string, string> = {};
  for (const key of [
    "customerName",
    "email",
    "phone",
    "zip",
    "street",
    "number",
    "complement",
    "district",
    "city",
    "state",
    "shippingMethod",
    "paymentMethod",
    "notes",
  ]) {
    values[key] = (formData.get(key) ?? "").toString().trim();
  }

  const errors: Record<string, string> = {};
  for (const [field, message] of required) {
    if (!values[field]) errors[field] = message;
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
    errors.email = "Informe um e-mail válido.";
  }
  if (values.zip && !/^\d{5}-?\d{3}$/.test(values.zip)) {
    errors.zip = "Use o formato 00000-000.";
  }

  const cartId = await readCartId();
  const lines = await getCartLines(cartId);
  if (!lines.length) {
    return { errors: { form: "Sua sacola está vazia." } };
  }

  if (Object.keys(errors).length) return { errors };

  const subtotalCents = lines.reduce((total, line) => total + line.product.priceCents * line.quantity, 0);
  const shippingMethod = values.shippingMethod === "express" ? "express" : "standard";
  const shippingCents = shippingCentsFor(subtotalCents, shippingMethod);
  const code = `BRV-${randomBytes(3).toString("hex").toUpperCase()}`;

  const [order] = await db
    .insert(orders)
    .values({
      code,
      customerName: values.customerName,
      email: values.email,
      phone: values.phone,
      zip: values.zip,
      street: values.street,
      number: values.number,
      complement: values.complement,
      district: values.district,
      city: values.city,
      state: values.state.slice(0, 2).toUpperCase(),
      shippingMethod,
      paymentMethod: values.paymentMethod || "pix",
      notes: values.notes,
      subtotalCents,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
      status: "confirmado",
    })
    .returning();

  await db.insert(orderItems).values(
    lines.map((line) => ({
      orderId: order.id,
      productId: line.product.id,
      name: line.product.name,
      slug: line.product.slug,
      imageUrl: line.product.imageUrl,
      priceCents: line.product.priceCents,
      quantity: line.quantity,
      color: line.color,
      size: line.size,
    })),
  );

  await clearCart(cartId);
  revalidatePath("/", "layout");
  redirect(`/pedido/${code}`);
}
