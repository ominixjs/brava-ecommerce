"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Photo } from "@/components/photo";
import { addToCart } from "@/lib/cart";
import { getProductBySlug } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { getOrder, updateOrder, type StoredOrder } from "@/lib/orders";
import { paymentConfig } from "@/lib/payment-config";
import { buildPixPayload, isPixConfigured } from "@/lib/payments";

const shippingLabels: Record<string, string> = {
  standard: "Entrega padrão · 5 a 9 dias úteis",
  express: "Entrega expressa · 2 a 4 dias úteis",
};

const paymentLabels: Record<string, string> = {
  pix: "Pix",
  cartao: "Cartão de crédito",
  boleto: "Boleto bancário",
};

function statusLabel(order: StoredOrder): string {
  switch (order.status) {
    case "aguardando_pagamento":
      return order.paymentMethod === "boleto"
        ? "Aguardando pagamento do boleto"
        : "Aguardando pagamento via Pix";
    case "pagamento_aprovado":
      return "Pagamento aprovado · em separação";
    case "em_analise":
      return "Pagamento em análise · em separação";
    case "cancelado":
      return "Pedido cancelado";
    default:
      return "Em separação";
  }
}

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function OrderView() {
  const router = useRouter();
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => null,
  );
  const storedOrder = useMemo<StoredOrder | null | undefined>(() => {
    if (search === null) return undefined;
    const code = new URLSearchParams(search).get("code") ?? "";
    return getOrder(code);
  }, [search]);
  // Versão atualizada localmente (Pix pago, cancelamento) sobre o pedido salvo.
  const [updatedOrder, setUpdatedOrder] = useState<StoredOrder | null>(null);
  const order = updatedOrder ?? storedOrder;
  const setOrder = setUpdatedOrder;
  const [qr, setQr] = useState<{ payload: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const pixPayload =
    order && order.paymentMethod === "pix" && order.status === "aguardando_pagamento"
      ? buildPixPayload({ amountCents: order.totalCents, txid: order.code })
      : null;

  const qrDataUrl = qr && qr.payload === pixPayload ? qr.url : null;

  useEffect(() => {
    if (!pixPayload) return;
    let cancelled = false;
    QRCode.toDataURL(pixPayload, { width: 320, margin: 1 })
      .then((url) => {
        if (!cancelled) setQr({ payload: pixPayload, url });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pixPayload]);

  useEffect(() => {
    if (!order || order.status !== "aguardando_pagamento" || order.paymentMethod !== "pix") {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order]);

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
  const awaitingPayment = order.status === "aguardando_pagamento";
  const pixDueAt = order.payment?.dueAt ? new Date(order.payment.dueAt).getTime() : null;
  const pixRemainingMs = pixDueAt ? pixDueAt - now : null;
  const pixExpired = pixRemainingMs !== null && pixRemainingMs <= 0;

  const markPixPaid = () => {
    const updated = updateOrder(order.code, {
      status: "em_analise",
      payment: order.payment ? { ...order.payment, status: "em_analise" } : undefined,
    });
    if (updated) setOrder(updated);
  };

  const cancelOrder = () => {
    const updated = updateOrder(order.code, {
      status: "cancelado",
      payment: order.payment ? { ...order.payment, status: "cancelado" } : undefined,
    });
    if (updated) setOrder(updated);
  };

  const buyAgain = () => {
    for (const item of items) {
      const productId = item.productId ?? getProductBySlug(item.slug)?.id;
      if (productId) addToCart(productId, item.color, item.size, item.quantity);
    }
    router.push("/carrinho");
  };

  const copyPixPayload = async () => {
    if (!pixPayload) return;
    try {
      await navigator.clipboard.writeText(pixPayload);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="shell py-12">
      <p className="eyebrow">Pedido {order.code}</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">
        {order.status === "cancelado"
          ? "Pedido cancelado"
          : awaitingPayment
            ? "Pedido aguardando pagamento"
            : "Pedido confirmado"}
      </h1>
      <p className="mt-3 max-w-xl text-stone">
        O resumo ficou salvo neste navegador, para {order.email}. Guarde o código do
        pedido: {order.code}.
      </p>
      <p className="mt-2 text-[0.95rem]">
        Status: <span className="text-clay">{statusLabel(order)}</span>
      </p>

      {order.paymentMethod === "pix" && awaitingPayment ? (
        <section className="mt-10 border border-line bg-shell p-6 md:p-8">
          <h2 className="text-[1.3rem]">Pague com Pix</h2>
          {isPixConfigured() && pixPayload ? (
            pixExpired ? (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
                O prazo de {paymentConfig.pixExpirationMinutes} minutos deste QR Code
                acabou. Não pague por ele — use “Comprar novamente” para gerar um novo
                pedido.
              </p>
            ) : (
              <div className="mt-5 flex flex-wrap items-start gap-8">
                {qrDataUrl ? (
                  // QR Code gerado no navegador a partir do payload Pix.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt="QR Code Pix do pedido"
                    width={220}
                    height={220}
                    className="border border-line"
                  />
                ) : null}
                <div className="max-w-md">
                  <p className="text-sm leading-relaxed text-stone">
                    Aponte a câmera do aplicativo do seu banco para o QR Code ou use o
                    copia-e-cola. Valor:{" "}
                    <span className="text-ink">{formatPrice(order.totalCents)}</span>
                    {pixRemainingMs !== null ? (
                      <>
                        {" "}· válido por mais{" "}
                        <span className="tabular-nums text-ink">
                          {formatCountdown(pixRemainingMs)}
                        </span>
                      </>
                    ) : null}
                    .
                  </p>
                  <p className="mt-4 break-all border border-line bg-bone p-3 text-xs leading-relaxed text-stone">
                    {pixPayload}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={copyPixPayload} className="btn btn-outline">
                      {copied ? "Código copiado" : "Copiar código Pix"}
                    </button>
                    <button type="button" onClick={markPixPaid} className="btn btn-primary">
                      Já fiz o pagamento
                    </button>
                  </div>
                </div>
              </div>
            )
          ) : (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">
              A chave Pix ainda não foi configurada pela loja, então o QR Code e o
              copia-e-cola não estão disponíveis para este pedido. Fale com a loja
              informando o código {order.code} para concluir o pagamento.
            </p>
          )}
        </section>
      ) : null}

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
              <p className="mt-2 text-sm text-stone">
                {shippingLabels[order.shippingMethod] ?? shippingLabels.standard}
              </p>
            </div>
            <div>
              <h2 className="text-[1.2rem]">Pagamento</h2>
              <p className="mt-3 text-sm text-stone">
                {paymentLabels[order.paymentMethod] ?? order.paymentMethod}
              </p>
              {order.paymentMethod === "cartao" && order.payment ? (
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  {order.payment.brand ?? "Cartão"} final {order.payment.last4} ·{" "}
                  {order.payment.installments}x de{" "}
                  {formatPrice(order.payment.installmentCents)} sem juros
                  {order.payment.demo ? (
                    <>
                      <br />
                      Modo demonstração: nenhuma cobrança real foi feita.
                    </>
                  ) : null}
                </p>
              ) : null}
              {order.paymentMethod === "boleto" && order.payment?.dueAt ? (
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  Vencimento: {dateFormatter.format(new Date(order.payment.dueAt))}
                  <br />
                  O pedido é liberado até 2 dias úteis após a confirmação do pagamento.
                </p>
              ) : null}
              {order.paymentMethod === "pix" && order.status === "em_analise" ? (
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  Você marcou o Pix como pago. A loja confere o recebimento e o pedido
                  segue para separação.
                </p>
              ) : null}
              <p className="mt-2 text-sm text-stone">Status: {statusLabel(order)}</p>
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

          <button type="button" onClick={buyAgain} className="btn btn-primary mt-6 w-full">
            Comprar novamente
          </button>
          <Link href="/produtos" className="btn btn-quiet mt-3 w-full">
            Continuar comprando
          </Link>
          {awaitingPayment ? (
            <button type="button" onClick={cancelOrder} className="btn btn-quiet mt-3 w-full">
              Cancelar pedido
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
