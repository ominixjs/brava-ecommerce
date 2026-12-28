import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { badgeFor } from "@/components/product-badge";
import { products } from "@/lib/catalog";
import { getCategories, getProductBySlug, getRelatedProducts } from "@/lib/data";
import { formatInstallments, formatPrice } from "@/lib/format";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return { title: product.name, description: product.summary };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const categories = getCategories();
  const related = getRelatedProducts(product.categorySlug, product.id, 4);

  const category = categories.find((item) => item.slug === product.categorySlug);
  const gallery = [product.imageUrl, ...(product.gallery ?? [])];

  return (
    <div className="shell py-12">
      <nav className="text-sm text-stone">
        <Link href="/" className="hover:text-ink">
          Início
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/produtos?categoria=${product.categorySlug}`} className="hover:text-ink">
          {category?.name ?? "Produtos"}
        </Link>
        <span className="mx-2">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductGallery name={product.name} gallery={gallery} badge={badgeFor(product)} />

        <div>
          <p className="eyebrow">{category?.name}</p>
          <h1 className="mt-3 text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.08]">{product.name}</h1>

          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-[1.35rem]">{formatPrice(product.priceCents)}</p>
            {product.compareAtCents ? (
              <p className="text-sm text-stone line-through">{formatPrice(product.compareAtCents)}</p>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-stone">{formatInstallments(product.priceCents)} sem juros</p>

          <p className="mt-6 max-w-md leading-relaxed text-stone">{product.summary}</p>

          <div className="mt-8">
            <AddToCartForm
              product={{
                id: product.id,
                colors: product.colors ?? [],
                sizes: product.sizes ?? [],
                stock: product.stock,
              }}
            />
          </div>

          <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
            <div className="py-4">
              <dt className="eyebrow">Descrição</dt>
              <dd className="mt-2 leading-relaxed text-stone">{product.description}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow">Composição</dt>
              <dd className="mt-2 text-stone">{product.material}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow">Como cuidar</dt>
              <dd className="mt-2 text-stone">{product.care}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow">Entrega</dt>
              <dd className="mt-2 text-stone">
                Frete grátis acima de R$ 299. Envio em até 2 dias úteis e entrega estimada de
                5 a 9 dias úteis, conforme a região.
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length ? (
        <section className="mt-20 border-t border-line pt-10">
          <h2 className="text-[1.5rem]">Combina com</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
