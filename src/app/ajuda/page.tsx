import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ajuda",
  description: "Frete, prazos, trocas, pagamento e cuidados com as peças da Brava.",
};

const topics = [
  {
    id: "frete",
    title: "Frete e prazos",
    items: [
      "Frete grátis para pedidos acima de R$ 299 em todo o Brasil.",
      "Abaixo disso, R$ 24,90 na entrega padrão, de 5 a 9 dias úteis.",
      "Entrega expressa de 2 a 4 dias úteis por R$ 39,90.",
      "Enviamos em até 2 dias úteis após a confirmação do pagamento.",
    ],
  },
  {
    id: "trocas",
    title: "Trocas e devoluções",
    items: [
      "Você tem 30 dias corridos a partir da entrega para pedir troca ou devolução.",
      "A primeira troca de cor ou medida tem frete por nossa conta.",
      "A peça deve estar sem uso, com etiqueta e embalagem original.",
      "A devolução é processada em até 5 dias úteis após o recebimento.",
    ],
  },
  {
    id: "pagamento",
    title: "Formas de pagamento",
    items: [
      "Pix, com aprovação imediata.",
      "Cartão de crédito em até 10x sem juros.",
      "Boleto bancário: o pedido é liberado até 2 dias úteis após o pagamento.",
    ],
  },
  {
    id: "cuidados",
    title: "Cuidados com o tecido",
    items: [
      "Algodão: água fria e ciclo delicado; nas toalhas, evite amaciante — ele veda a fibra e reduz a absorção.",
      "Poliéster/microfibra: ciclo delicado, sem alvejante, e secagem à sombra para manter a maciez.",
      "Linho: água fria, ciclo delicado, sem alvejante; o enrugado natural faz parte do tecido.",
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="shell py-12">
      <p className="eyebrow">Ajuda</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Perguntas frequentes</h1>
      <p className="mt-3 max-w-xl text-stone">
        Se ficar qualquer dúvida, escreva para ola@bravahome.com.br — respondemos em até
        um dia útil.
      </p>

      <div className="mt-10 space-y-10">
        {topics.map((topic) => (
          <section key={topic.id} id={topic.id} className="scroll-mt-40 border-t border-line pt-6">
            <h2 className="text-[1.4rem]">{topic.title}</h2>
            <ul className="mt-4 space-y-2">
              {topic.items.map((item) => (
                <li key={item} className="flex gap-3 text-stone">
                  <span aria-hidden="true" className="text-clay">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Link href="/produtos" className="btn btn-primary mt-12">
        Ver produtos
      </Link>
    </div>
  );
}
