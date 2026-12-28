"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Photo } from "@/components/photo";
import { formatPrice } from "@/lib/format";
import { getOrder, type StoredOrder } from "@/lib/orders";

const shippingLabels: Record<string, string> = {
  standard: "Entrega padrão · 5 a 9 dias úteis",
  express: "Entrega expressa · 2 a 4 dias úteis",
};

const paymentLabels: Record<string, string> = {
  pix: "Pix",
  cartao: "Cartão de crédito em até 10x",
  boleto: "Boleto bancário",
};

export function OrderView() {
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => null,
  );
  const order = useMemo<StoredOrder | null | undefined>(() => {
    if (search === null) return undefined;
    const code = new URLSearchParams(search).get("code") ?? "";
    return getOrder(code);
  }, [search]);

  if (order === undefined) {
    return (
      <div className="shell py-12">
        <p className="eyebrow">Pedido</p>
        <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Pedido confirmado</h1>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="shell py-24 text-center">
        <p className="eyebrow">Erro 404</p>
        <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Não encontramos esta página.</h1>
        <p className="mt-3 text-stone">
          O pedido fica salvo no navegador onde a compra foi feita.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/produtos" className="btn btn-primary">
            Ver produtos
          </Link>
          <Link href="/" className="btn btn-outline">
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  const items = order.items;

  return (
    <div className="shell py-12">
      <p className="eyebrow">Pedido {order.code}</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Pedido confirmado</h1>
      <p className="mt-3 max-w-xl text-stone">
        O resumo ficou salvo neste navegador, para {order.email}. Guarde o código do
        pedido: {order.code}.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={`${item.slug}-${item.color ?? ""}-${item.size ?? ""}`} className="flex items-center gap-5 py-5">
                <Link href={`/produtos/${item.slug}`} className="w-20 shrink-0">
                  <div className="card-media">
                    <Photo src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                </Link>
                <div className="flex flex-1 flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-[1rem]">{item.name}</p>
                    <p className="mt-1 text-sm text-stone">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-1 text-sm text-stone">Quantidade: {item.quantity}</p>
                  </div>
                  <p className="tabular-nums">{formatPrice(item.priceCents * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-[1.2rem]">Entrega</h2>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                {order.customerName}
                <br />
                {order.street}, {order.number}
                {order.complement ? ` · ${order.complement}` : ""}
                <br />
                {order.district ? `${order.district} · ` : ""}
                {order.city} / {order.state}
                <br />
                CEP {order.zip}
              </p>
            </div>
            <div>
              <h2 className="text-[1.2rem]">Pagamento</h2>
              <p className="mt-3 text-sm text-stone">
                {paymentLabels[order.paymentMethod] ?? order.paymentMethod}
              </p>
              <p className="mt-2 text-sm text-stone">
                {shippingLabels[order.shippingMethod] ?? shippingLabels.standard}
              </p>
              <p className="mt-2 text-sm text-stone">
                Status: {order.status === "confirmado" ? "Em separação" : order.status}
              </p>
            </div>
          </div>
        </div>

        <aside className="h-fit border border-line bg-shell p-6">
          <h2 className="text-[1.3rem]">Resumo</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(order.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone">Frete</dt>
              <dd className="tabular-nums">
                {order.shippingCents === 0 ? "Grátis" : formatPrice(order.shippingCents)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>

          <Link href="/produtos" className="btn btn-quiet mt-6 w-full">
            Continuar comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
