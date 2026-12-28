"use client";

import { useState, useSyncExternalStore } from "react";
import { Photo } from "./photo";
import { ProductBadge, type ProductBadgeKind } from "./product-badge";

export function ProductGallery({
  name,
  gallery,
  badge,
}: {
  name: string;
  gallery: string[];
  badge?: ProductBadgeKind | null;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Mantém suporte ao link ?foto=N usado antes da versão estática.
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => "",
  );
  const requested = Number(new URLSearchParams(search).get("foto"));
  const initialIndex =
    Number.isInteger(requested) && requested > 0 && requested < gallery.length
      ? requested
      : 0;
  const activeIndex = selectedIndex ?? initialIndex;

  return (
    <div>
      <div className="card-media relative">
        {badge ? (
          <span className="absolute left-3 top-3 z-10">
            <ProductBadge kind={badge} />
          </span>
        ) : null}
        <Photo
          src={gallery[activeIndex]}
          alt={`${name} — foto ${activeIndex + 1}`}
          className="h-full w-full object-cover"
          eager
        />
      </div>

      {gallery.length > 1 ? (
        <div className="mt-4 grid grid-cols-4 gap-3">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`${name} — foto ${index + 1}`}
              className={`card-media border ${
                index === activeIndex ? "border-ink" : "border-line hover:border-stone"
              }`}
            >
              <Photo
                src={image}
                alt={`${name} — miniatura ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
