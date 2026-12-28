import Image from "next/image";
import Link from "next/link";
import iconeInstagram from "@/assets/icone-instagram.png";
import iconeSacola from "@/assets/icone-sacola.png";
import { getCategories } from "@/lib/data";
import { CartCount } from "./cart-count";
import { Logo } from "./logo";

export function SiteHeader() {
  const categories = getCategories();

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

        <div className="flex items-center gap-5">
          <a
            href="https://www.instagram.com/bravacasaedecoracao/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da Brava: @bravacasaedecoracao"
            className="transition-opacity hover:opacity-60"
          >
            <Image src={iconeInstagram} alt="" className="h-5 w-5" />
          </a>
          <Link
            href="/carrinho"
            aria-label="Sacola de compras"
            className="flex items-center gap-2 text-[0.8rem] uppercase tracking-[0.12em] text-ink transition-colors hover:text-clay"
          >
            <Image src={iconeSacola} alt="" className="h-5 w-auto" />
            <span className="hidden sm:inline">Sacola</span>
            <CartCount />
          </Link>
        </div>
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
