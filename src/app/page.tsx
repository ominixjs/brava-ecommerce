import Link from "next/link";
import { Photo } from "@/components/photo";
import { ProductCard } from "@/components/product-card";
import { editorialImage, heroImage } from "@/lib/catalog";
import { getCategories, getFeaturedProducts } from "@/lib/data";

const highlights = [
  {
    title: "Frete grátis acima de R$ 299",
    text: "Entregamos em todo o Brasil. Abaixo disso, R$ 24,90.",
  },
  {
    title: "Troca grátis em 30 dias",
    text: "Errou a cor ou a medida? A gente resolve sem burocracia.",
  },
  {
    title: "Materiais que duram",
    text: "Algodão, poliéster/microfibra e linho.",
  },
];

export default function HomePage() {
  const categories = getCategories();
  const featured = getFeaturedProducts(8);

  return (
    <div>
      <section className="shell grid items-center gap-10 py-14 md:grid-cols-2 md:gap-16 md:py-20">
        <div>
          <p className="eyebrow">Cama · Mesa · Banho · Decoração</p>
          <h1 className="mt-5 text-[clamp(2.4rem,5.5vw,3.9rem)] leading-[1.02]">
            A casa resolvida com
            <br />
            poucas peças boas.
          </h1>
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-stone">
            Tecidos naturais, medidas certas e cores que combinam entre si. Escolha uma
            categoria e comece pelo que falta.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/produtos" className="btn btn-primary">
              Ver produtos
            </Link>
            <Link href="/sobre" className="btn btn-outline">
              Sobre a Brava
            </Link>
          </div>
        </div>

        <div className="card-media md:aspect-[4/5]">
          <Photo
            src={heroImage}
            alt="Cama feita com jogo de lençol de linho cru e manta cor de areia"
            className="h-full w-full object-cover"
            eager
          />
        </div>
      </section>

      <section className="shell border-t border-line pt-12">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-[1.6rem]">Categorias</h2>
          <Link href="/produtos" className="text-sm text-stone underline decoration-line underline-offset-4 hover:text-ink">
            Ver tudo
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {categories.map((category) => (
            <Link key={category.slug} href={`/produtos?categoria=${category.slug}`} className="group block">
              <div className="card-media">
                <Photo
                  src={category.imageUrl}
                  alt={category.name}
                  className="group-hover:scale-[1.04]"
                />
              </div>
              <h3 className="mt-4 text-[1.1rem]">{category.name}</h3>
              <p className="mt-1 text-sm text-stone">{category.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell border-t border-line pt-12">
        <h2 className="text-[1.6rem]">Mais escolhidos</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="shell grid items-center gap-10 border-t border-line py-14 md:grid-cols-2 md:gap-16">
        <div className="card-media md:aspect-[4/5]">
          <Photo
            src={editorialImage}
            alt="Pilha de tecidos de linho dobrados em tons neutros"
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <h2 className="text-[clamp(1.8rem,4vw,2.4rem)] leading-[1.1]">
            Qualidade em Cada Detalhe, Escolhas que Encantam
          </h2>
          <p className="mt-5 text-stone">
            Cada produto é escolhido cuidadosamente, priorizando qualidade, acabamento,
            tecidos, estampas e detalhes que fazem a diferença. Nosso catálogo reúne
            peças que combinam beleza, conforto e sofisticação, sempre com preços
            acessíveis para proporcionar a você excelentes escolhas.
          </p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {highlights.map((item) => (
              <div key={item.title} className="flex flex-col gap-1 py-4">
                <dt className="text-[0.95rem]">{item.title}</dt>
                <dd className="text-sm text-stone">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
