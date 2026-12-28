import catalogoJson from "../data/catalogo.json";
import type { CatalogoJson } from "./catalogo-modelo";

// Fonte única da loja: src/data/catalogo.json (modelo em catalogo-modelo.ts,
// guia em src/data/README-catalogo.md, editor visual em /editor).
const catalogo = catalogoJson as CatalogoJson;

export type ColorOption = { name: string; hex: string };

const photo = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=1200`;

const wide = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1400&h=900`;

// Fotos provisórias da home/Sobre (arquivos originais não vieram no ZIP).
export const heroImage = wide(18084887);
export const editorialImage = photo(15852132);

/**
 * Imagem do catálogo: URL https externa passa direto; caminho local
 * ("/produtos/arquivo.jpg", arquivo em public/produtos/) ganha o basePath
 * do GitHub Pages.
 */
export function resolverImagem(caminho: string): string {
  if (caminho.startsWith("/") && !caminho.startsWith("/brava-ecommerce/")) {
    return `/brava-ecommerce${caminho}`;
  }
  return caminho;
}

export type Category = {
  slug: string;
  name: string;
  tagline: string;
  imageUrl: string;
  sortOrder: number;
};

export type ProductSeed = {
  slug: string;
  name: string;
  categorySlug: string;
  summary: string;
  description: string;
  material: string;
  care: string;
  priceCents: number;
  compareAtCents?: number | null;
  imageUrl: string;
  gallery: string[];
  colors: ColorOption[];
  sizes: string[];
  stock: number;
  featured: boolean;
  badge?: "novidade" | "quente";
  sortOrder: number;
};

export type Product = ProductSeed & {
  id: number;
  compareAtCents: number | null;
};

export const categorySeed: Category[] = catalogo.categorias.map((categoria) => ({
  slug: categoria.slug,
  name: categoria.nome,
  tagline: categoria.descricao,
  imageUrl: resolverImagem(categoria.imagem),
  sortOrder: categoria.ordem,
}));

export const productSeed: ProductSeed[] = catalogo.produtos.map((produto) => ({
  slug: produto.slug,
  name: produto.nome,
  categorySlug: produto.categoria,
  summary: produto.resumo,
  description: produto.descricao,
  material: produto.material,
  care: produto.cuidados,
  priceCents: Math.round(produto.preco * 100),
  compareAtCents:
    produto.precoAntigo === null ? null : Math.round(produto.precoAntigo * 100),
  imageUrl: resolverImagem(produto.imagem),
  gallery: produto.galeria.map(resolverImagem),
  colors: produto.cores.map((cor) => ({ name: cor.nome, hex: cor.hex })),
  sizes: produto.tamanhos,
  stock: produto.estoque,
  featured: produto.destaque,
  badge: produto.selo ?? undefined,
  sortOrder: produto.ordem,
}));

export const categories: Category[] = [...categorySeed].sort(
  (a, b) => a.sortOrder - b.sortOrder,
);

export const products: Product[] = productSeed.map((product, index) => ({
  ...product,
  id: index + 1,
  compareAtCents: product.compareAtCents ?? null,
}));
