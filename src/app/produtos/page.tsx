import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { getCategories, listProducts } from "@/lib/data";

type SearchParams = { categoria?: string; q?: string; ordem?: string };

export const metadata: Metadata = {
  title: "Produtos",
  description: "Catálogo Brava: cama, mesa, banho e decoração em materiais naturais.",
};

const sortOptions = [
  { value: "relevancia", label: "Relevância" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "novidades", label: "Novidades" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const category = params.categoria ?? "";
  const query = params.q ?? "";
  const sort = params.ordem ?? "relevancia";

  const [categories, products] = await Promise.all([
    getCategories(),
    listProducts({ category: category || undefined, q: query || undefined, sort }),
  ]);

  const activeCategory = categories.find((item) => item.slug === category) ?? null;

  const href = (next: Partial<SearchParams>) => {
    const merged = { categoria: category, q: query, ordem: sort, ...next };
    const search = new URLSearchParams();
    if (merged.categoria) search.set("categoria", merged.categoria);
    if (merged.q) search.set("q", merged.q);
    if (merged.ordem && merged.ordem !== "relevancia") search.set("ordem", merged.ordem);
    const qs = search.toString();
    return qs ? `/produtos?${qs}` : "/produtos";
  };

  return (
    <div className="shell py-12">
      <nav className="text-sm text-stone">
        <Link href="/" className="hover:text-ink">
          Início
        </Link>
        <span className="mx-2">/</span>
        <span>{activeCategory ? activeCategory.name : "Produtos"}</span>
      </nav>

      <header className="mt-6 flex flex-col gap-2">
        <h1 className="text-[clamp(1.9rem,4vw,2.6rem)]">
          {activeCategory ? activeCategory.name : "Todos os produtos"}
        </h1>
        <p className="max-w-xl text-stone">
          {activeCategory
            ? activeCategory.tagline
            : "Cama, mesa, banho e decoração. Peças que combinam entre si."}
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-5 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href={href({ categoria: "" })}
            className={`h-9 px-4 text-[0.75rem] uppercase tracking-[0.12em] leading-9 transition-colors ${
              category ? "text-stone hover:text-ink" : "bg-ink text-bone"
            }`}
          >
            Todos
          </Link>
          {categories.map((item) => (
            <Link
              key={item.slug}
              href={href({ categoria: item.slug })}
              className={`h-9 px-4 text-[0.75rem] uppercase tracking-[0.12em] leading-9 transition-colors ${
                category === item.slug ? "bg-ink text-bone" : "text-stone hover:text-ink"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <form action="/produtos" method="get" className="flex gap-2">
            {category ? <input type="hidden" name="categoria" value={category} /> : null}
            {sort !== "relevancia" ? <input type="hidden" name="ordem" value={sort} /> : null}
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Buscar peça"
              className="field h-11 w-44 md:w-56"
            />
            <button type="submit" className="btn btn-quiet h-11 px-5">
              Buscar
            </button>
          </form>

          <div className="flex items-center gap-3 text-sm">
            <span className="eyebrow">Ordenar</span>
            {sortOptions.map((option) => (
              <Link
                key={option.value}
                href={href({ ordem: option.value })}
                className={`transition-colors ${
                  sort === option.value ? "text-ink underline decoration-line underline-offset-4" : "text-stone hover:text-ink"
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-stone">
        {products.length} {products.length === 1 ? "peça" : "peças"}
        {activeCategory ? ` em ${activeCategory.name.toLowerCase()}` : ""}
        {query ? ` para “${query}”` : ""}
      </p>

      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-16 border border-line bg-shell p-10 text-center">
          <p className="text-lg">Nenhuma peça encontrada.</p>
          <p className="mt-2 text-sm text-stone">
            Tente outra palavra ou veja o catálogo completo.
          </p>
          <Link href="/produtos" className="btn btn-primary mt-6">
            Ver tudo
          </Link>
        </div>
      )}
    </div>
  );
}
