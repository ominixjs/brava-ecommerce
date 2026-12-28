import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, categories, products, type Product } from "@/db/schema";

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
}

export async function getCategoryBySlug(slug: string) {
  const [row] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return row ?? null;
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.featured, true))
    .orderBy(asc(products.sortOrder))
    .limit(limit);
}

export type ListProductsParams = {
  category?: string;
  q?: string;
  sort?: string;
};

export async function listProducts({ category, q, sort }: ListProductsParams = {}): Promise<Product[]> {
  const filters: SQL[] = [];

  if (category) {
    filters.push(eq(products.categorySlug, category));
  }

  const term = q?.trim();
  if (term) {
    const like = `%${term}%`;
    const search = or(
      ilike(products.name, like),
      ilike(products.summary, like),
      ilike(products.material, like),
    );
    if (search) filters.push(search);
  }

  const orderBy =
    sort === "menor-preco"
      ? [asc(products.priceCents)]
      : sort === "maior-preco"
        ? [desc(products.priceCents)]
        : sort === "novidades"
          ? [desc(products.createdAt)]
          : [asc(products.sortOrder)];

  return db
    .select()
    .from(products)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(...orderBy);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return row ?? null;
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeId: number,
  limit = 4,
): Promise<Product[]> {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.categorySlug, categorySlug))
    .orderBy(asc(products.sortOrder))
    .limit(limit + 1);
  return rows.filter((row) => row.id !== excludeId).slice(0, limit);
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (!ids.length) return [];
  return db.select().from(products).where(inArray(products.id, ids));
}

export async function countProductsByCategory(): Promise<Record<string, number>> {
  const rows = await db
    .select({ slug: products.categorySlug, total: sql<number>`count(*)::int` })
    .from(products)
    .groupBy(products.categorySlug);
  return Object.fromEntries(rows.map((row) => [row.slug, row.total]));
}

export async function getCartLines(cartId: string | null) {
  if (!cartId) return [];
  return db
    .select({
      id: cartItems.id,
      quantity: cartItems.quantity,
      color: cartItems.color,
      size: cartItems.size,
      product: products,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId))
    .orderBy(asc(cartItems.createdAt));
}

export async function getCartCount(cartId: string | null): Promise<number> {
  if (!cartId) return 0;
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${cartItems.quantity}), 0)::int` })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
  return row?.total ?? 0;
}
