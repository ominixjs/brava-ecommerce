import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, pool } from "./index";
import { cartItems, carts, categories, orderItems, orders, products, subscribers } from "./schema";
import { categorySeed, productSeed } from "./seed-data";

async function main() {
  await db.execute(
    sql`truncate table order_items, orders, cart_items, carts, subscribers, products, categories restart identity cascade`,
  );

  await db.insert(categories).values(categorySeed);

  await db.insert(products).values(
    productSeed.map((product) => ({
      slug: product.slug,
      name: product.name,
      categorySlug: product.categorySlug,
      summary: product.summary,
      description: product.description,
      material: product.material,
      care: product.care,
      priceCents: product.priceCents,
      compareAtCents: product.compareAtCents ?? null,
      imageUrl: product.imageUrl,
      gallery: product.gallery,
      colors: product.colors,
      sizes: product.sizes,
      stock: product.stock,
      featured: product.featured,
      sortOrder: product.sortOrder,
    })),
  );

  const [{ count }] = (await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)) as { count: number }[];

  console.log(`Brava: ${categorySeed.length} categorias e ${count} produtos cadastrados.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
