import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { discountPercent, formatPrice } from "@/lib/format";
import { Photo } from "./photo";
import { badgeFor, ProductBadge } from "./product-badge";

export function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.priceCents, product.compareAtCents);
  const badge = badgeFor(product);

  return (
    <Link href={`/produtos/${product.slug}`} className="group block">
      <div className="card-media relative">
        <Photo
          src={product.imageUrl}
          alt={product.name}
          className="group-hover:scale-[1.04]"
        />
        {badge ? (
          <span className="absolute right-3 top-3">
            <ProductBadge kind={badge} />
          </span>
        ) : null}
        {off ? (
          <span className="absolute left-3 top-3 bg-shell/90 px-2 py-1 text-[0.62rem] uppercase tracking-[0.16em] text-clay">
            −{off}%
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <h3 className="text-[1.05rem] leading-snug">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-stone">{product.summary}</p>
        <p className="mt-2 flex items-baseline gap-2">
          <span>{formatPrice(product.priceCents)}</span>
          {product.compareAtCents ? (
            <span className="text-sm text-stone line-through">
              {formatPrice(product.compareAtCents)}
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
