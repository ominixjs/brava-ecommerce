import Link from "next/link";
import { readCartId } from "@/lib/cart";
import { getCartCount, getCategories } from "@/lib/data";
import { Logo } from "./logo";

export async function SiteHeader() {
  const [categories, cartId] = await Promise.all([getCategories(), readCartId()]);
  const itemCount = await getCartCount(cartId);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bone/95 backdrop-blur-sm">
      <div className="border-b border-line/70 bg-shell">
        <p className="shell py-2 text-center text-[0.65rem] uppercase tracking-[0.2em] text-stone">
          Frete grátis acima de R$ 299 · Troca grátis em 30 dias
        </p>
      </div>

      <div className="shell flex items-center justify-between gap-6 py-4">
        <Logo />

        <nav className="hidden items-center gap-7 md:flex">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/produtos?categoria=${category.slug}`}
              className="text-[0.8rem] uppercase tracking-[0.12em] text-stone transition-colors hover:text-ink"
            >
              {category.name}
            </Link>
          ))}
          <Link
            href="/sobre"
            className="text-[0.8rem] uppercase tracking-[0.12em] text-stone transition-colors hover:text-ink"
          >
            Sobre
          </Link>
        </nav>

        <Link
          href="/carrinho"
          className="flex items-center gap-2 text-[0.8rem] uppercase tracking-[0.12em] text-ink transition-colors hover:text-clay"
        >
          Sacola
          <span className="grid h-5 min-w-5 place-items-center rounded-full border border-line bg-shell px-1 text-[0.7rem] tabular-nums">
            {itemCount}
          </span>
        </Link>
      </div>

      <nav className="shell flex gap-6 overflow-x-auto pb-3 md:hidden">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/produtos?categoria=${category.slug}`}
            className="shrink-0 text-[0.75rem] uppercase tracking-[0.12em] text-stone"
          >
            {category.name}
          </Link>
        ))}
        <Link href="/sobre" className="shrink-0 text-[0.75rem] uppercase tracking-[0.12em] text-stone">
          Sobre
        </Link>
      </nav>
    </header>
  );
}
