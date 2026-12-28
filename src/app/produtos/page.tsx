import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { ProductsCatalog } from "@/components/products-catalog";
import { listProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Produtos",
  description: "Catálogo Brava: cama, mesa, banho e decoração em materiais naturais.",
};

// Conteúdo estático exibido enquanto o filtro (categoria/busca/ordem, via URL)
// é aplicado no navegador.
function ProductsFallback() {
  const products = listProducts();
  return (
    <div className="shell py-12">
      <header className="mt-6 flex flex-col gap-2">
        <h1 className="text-[clamp(1.9rem,4vw,2.6rem)]">Todos os produtos</h1>
        <p className="max-w-xl text-stone">
          Cama, mesa, banho e decoração. Peças que combinam entre si.
        </p>
      </header>
      <p className="mt-6 text-sm text-stone">{products.length} peças</p>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsCatalog />
    </Suspense>
  );
}
