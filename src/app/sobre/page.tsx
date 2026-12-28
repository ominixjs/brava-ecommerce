import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { editorialImage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Acreditamos que qualidade, conforto e beleza devem estar ao alcance de todos.",
};

const materials = [
  {
    title: "Algodão",
    text: "Macio, respirável e altamente absorvente. É ideal para jogos de cama e toalhas, proporcionando conforto no contato com a pele e boa durabilidade no uso diário.",
  },
  {
    title: "Poliéster / Microfibra",
    text: "Leve, resistente e de secagem rápida. Muito usado em edredons, almofadas e tapetes, oferece praticidade, fácil manutenção e ótimo custo-benefício.",
  },
  {
    title: "Linho",
    text: "Fresco, durável e naturalmente elegante. Perfeito para jogos de cama e peças decorativas, traz sofisticação e conforto em todas as estações.",
  },
];

export default function AboutPage() {
  return (
    <div className="shell py-12">
      <p className="eyebrow">Sobre</p>
      <h1 className="mt-4 max-w-2xl text-[clamp(2rem,4.6vw,3rem)] leading-[1.05]">
        Conectando Qualidade, Variedade e Oportunidades do Brasil e do Mundo
      </h1>

      <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
        <div className="space-y-5 text-stone">
          <p>
            Acreditamos que qualidade, conforto e beleza devem estar ao alcance de todos.
            Nossa proposta é oferecer produtos nacionais e internacionais que se destacam
            pelo cuidado nos detalhes, pela qualidade dos tecidos, pelo acabamento, pelas
            estampas e pelas formas, sempre buscando unir bom gosto, funcionalidade e
            preços acessíveis.
          </p>
          <p>
            Queremos proporcionar aos brasileiros a oportunidade de conhecer e adquirir
            produtos de diferentes regiões e países, apresentando novas opções, tendências
            e estilos por meio de um catálogo cuidadosamente selecionado. Trabalhamos tanto
            com produtos disponíveis no mercado nacional quanto com parceiros e
            fornecedores internacionais, ampliando a variedade de opções e possibilitando
            que determinados produtos sejam enviados diretamente do fornecedor até a casa
            do cliente.
          </p>
          <p>
            Nosso compromisso é aproximar você de produtos diferenciados, com qualidade e
            características que merecem ser conhecidas, sem que seja necessário pagar
            preços elevados para ter acesso a eles.
          </p>
          <p>
            Mais do que vender produtos, buscamos oferecer boas experiências, valorizando
            cada detalhe e mostrando que é possível unir qualidade, conforto, variedade e
            sofisticação a preços justos e acessíveis.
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
