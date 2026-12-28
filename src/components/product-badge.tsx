import type { Product } from "@/lib/catalog";

export type ProductBadgeKind = "novidade" | "quente";

/** Selo do produto: novidade explícita no catálogo; quente = mais escolhidos. */
export function badgeFor(product: Product): ProductBadgeKind | null {
  if (product.badge) return product.badge;
  return product.featured ? "quente" : null;
}

export function ProductBadge({ kind }: { kind: ProductBadgeKind }) {
  if (kind === "novidade") {
    return (
      <span className="bg-ink px-2 py-1 text-[0.62rem] uppercase tracking-[0.16em] text-bone">
        Novidade
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 bg-clay px-2 py-1 text-[0.62rem] uppercase tracking-[0.16em] text-bone">
      <svg
        width="9"
        height="11"
        viewBox="0 0 10 12"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M5 0c.6 2.2 3 3.4 3 6a3 3 0 1 1-6 0c0-1.2.5-2.1 1.2-3 .3.8.8 1.3 1.5 1.6C4.4 3.2 4.6 1.5 5 0Z" />
      </svg>
      Quente
    </span>
  );
}
