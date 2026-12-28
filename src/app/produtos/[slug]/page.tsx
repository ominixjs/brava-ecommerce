import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { Photo } from "@/components/photo";
import { ProductCard } from "@/components/product-card";
import { getCategories, getProductBySlug, getRelatedProducts } from "@/lib/data";
import { formatInstallments, formatPrice } from "@/lib/format";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ foto?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return { title: product.name, description: product.summary };
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  const [{ slug }, { foto }] = await Promise.all([params, searchParams]);
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, related] = await Promise.all([
    getCategories(),
    getRelatedProducts(product.categorySlug, product.id, 4),
  ]);

  const category = categories.find((item) => item.slug === product.categorySlug);
  const gallery = [product.imageUrl, ...(product.gallery ?? [])];
  const requested = Number(foto);
  const activeIndex = Number.isInteger(requested) && requested > 0 && requested < gallery.length
    ? requested
    : 0;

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
        <div>
          <div className="card-media">
            <Photo
              src={gallery[activeIndex]}
              alt={`${product.name} — foto ${activeIndex + 1}`}
              className="h-full w-full object-cover"
              eager
            />
          </div>

          {gallery.length > 1 ? (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {gallery.map((image, index) => (
                <Link
                  key={`${image}-${index}`}
                  href={index === 0 ? `/produtos/${product.slug}` : `/produtos/${product.slug}?foto=${index}`}
                  scroll={false}
                  className={`card-media border ${
                    index === activeIndex ? "border-ink" : "border-line hover:border-stone"
                  }`}
                >
                  <Photo src={image} alt={`${product.name} — miniatura ${index + 1}`} className="h-full w-full object-cover" />
                </Link>
              ))}
            </div>
          ) : null}
        </div>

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
