import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { editorialImage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sobre",
  description: "A Brava vende poucas peças, testadas de verdade, para casa, mesa e banho.",
};

const materials = [
  {
    title: "Linho lavado",
    text: "Vem de tear na Europa e passa por lavagem industrial. Já sai macio e com o enrugado natural.",
  },
  {
    title: "Algodão pima",
    text: "Fibra longa, que perde menos pelinho na lavagem e mantém a toalha absorvente por anos.",
  },
  {
    title: "Cerâmica de torno",
    text: "Peças queimadas a 1.240 °C em ateliês do interior de Minas Gerais. Cada uma sai um pouco diferente.",
  },
];

export default function AboutPage() {
  return (
    <div className="shell py-12">
      <p className="eyebrow">Sobre</p>
      <h1 className="mt-4 max-w-2xl text-[clamp(2rem,4.6vw,3rem)] leading-[1.05]">
        Menos peças, escolhidas com mais cuidado.
      </h1>

      <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
        <div className="space-y-5 text-stone">
          <p>
            A Brava começou em 2021, depois de um apartamento pequeno e uma lista de compras
            que não cabia nele. Faltava uma loja que vendesse o básico bem feito, sem
            catálogo infinito.
          </p>
          <p>
            Trabalhamos com quatro categorias e poucas referências em cada uma. Antes de
            entrar no site, cada peça passa por 20 lavagens e alguns meses de uso na casa de
            quem trabalha aqui. O que encolhe, desfia ou perde cor não entra.
          </p>
          <p>
            As cores são sempre neutras — cru, areia, cinza, terracota — para que o que você
            comprar hoje combine com o que comprou ano passado.
          </p>
        </div>

        <div className="card-media md:aspect-[4/5]">
          <Photo
            src={editorialImage}
            alt="Tecidos dobrados em tons neutros"
            className="h-full w-full object-cover"
            eager
          />
        </div>
      </div>

      <section className="mt-16 border-t border-line pt-12">
        <h2 className="text-[1.6rem]">Materiais</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {materials.map((item) => (
            <div key={item.title}>
              <h3 className="text-[1.1rem]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 border border-line bg-shell p-8 md:p-12">
        <h2 className="text-[1.5rem]">Precisa de ajuda para escolher?</h2>
        <p className="mt-3 max-w-xl text-stone">
          Temos uma tabela de medidas e as perguntas mais frequentes sobre frete, troca e
          cuidados com o tecido.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/ajuda" className="btn btn-primary">
            Ver ajuda
          </Link>
          <Link href="/produtos" className="btn btn-outline">
            Ver produtos
          </Link>
        </div>
      </section>
    </div>
  );
}
