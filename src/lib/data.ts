import { categories, products, type Category, type Product } from "./catalog";

export type { Category, Product };

export function getCategories(): Category[] {
  return categories;
}

export function getCategoryBySlug(slug: string): Category | null {
  return categories.find((category) => category.slug === slug) ?? null;
}

export function getFeaturedProducts(limit = 8): Product[] {
  return products
    .filter((product) => product.featured)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, limit);
}

export type ListProductsParams = {
  category?: string;
  q?: string;
  sort?: string;
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function listProducts({ category, q, sort }: ListProductsParams = {}): Product[] {
  const term = q?.trim() ? normalize(q.trim()) : "";
  const filtered = products.filter((product) => {
    if (category && product.categorySlug !== category) return false;
    if (!term) return true;
    return [product.name, product.summary, product.material].some((field) =>
      normalize(field).includes(term),
    );
  });

  const sorted = [...filtered];
  if (sort === "menor-preco") sorted.sort((a, b) => a.priceCents - b.priceCents);
  else if (sort === "maior-preco") sorted.sort((a, b) => b.priceCents - a.priceCents);
  // "Novidades": no banco era createdAt desc (ordem de cadastro invertida);
  // no catálogo estático, o cadastro segue o sortOrder.
  else if (sort === "novidades") sorted.sort((a, b) => b.sortOrder - a.sortOrder);
  else sorted.sort((a, b) => a.sortOrder - b.sortOrder);
  return sorted;
}

export function getProductBySlug(slug: string): Product | null {
  return products.find((product) => product.slug === slug) ?? null;
}

export function getProductById(id: number): Product | null {
  return products.find((product) => product.id === id) ?? null;
}

export function getRelatedProducts(
  categorySlug: string,
  excludeId: number,
  limit = 4,
): Product[] {
  return products
    .filter((product) => product.categorySlug === categorySlug && product.id !== excludeId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, limit);
}
