import Link from "next/link";
import type { Metadata } from "next";
import { removeItemAction, setQuantityAction } from "@/app/actions";
import { Photo } from "@/components/photo";
import { readCartId } from "@/lib/cart";
import { getCartLines } from "@/lib/data";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  formatPrice,
  shippingCentsFor,
} from "@/lib/format";

export const metadata: Metadata = { title: "Sacola" };

type Line = Awaited<ReturnType<typeof getCartLines>>[number];

function QuantityControl({ line }: { line: Line }) {
  const variants = [
    { label: "−", quantity: line.quantity - 1, name: "Diminuir" },
    { label: "+", quantity: line.quantity + 1, name: "Aumentar" },
  ];

  return (
    <div className="flex items-center border border-line bg-shell">
      {variants.map((variant) => (
        <form key={variant.label} action={setQuantityAction} className="h-11">
          <input type="hidden" name="itemId" value={line.id} />
          <input type="hidden" name="quantity" value={variant.quantity} />
          <button
            type="submit"
            aria-label={`${variant.name} quantidade de ${line.product.name}`}
            className="h-full w-10 text-lg text-stone transition-colors hover:text-ink"
          >
            {variant.label}
          </button>
        </form>
      ))}
      <span className="w-9 text-center text-sm tabular-nums">{line.quantity}</span>
    </div>
  );
}

export default async function CartPage() {
  const cartId = await readCartId();
  const lines = await getCartLines(cartId);
  const subtotal = lines.reduce((total, line) => total + line.product.priceCents * line.quantity, 0);
  const shipping = shippingCentsFor(subtotal, "standard");
  const missingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotal);

  if (!lines.length) {
    return (
      <div className="shell py-16">
        <h1 className="text-[2rem]">Sua sacola</h1>
        <div className="mt-8 border border-line bg-shell p-10 text-center">
          <p className="text-lg">Está vazia.</p>
          <p className="mt-2 text-sm text-stone">
            Escolha uma categoria e comece pelo que falta na casa.
          </p>
          <Link href="/produtos" className="btn btn-primary mt-6">
            Ver produtos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell py-12">
      <nav className="text-sm text-stone">
        <Link href="/produtos" className="hover:text-ink">
          Continuar comprando
        </Link>
      </nav>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Sua sacola</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map((line) => (
            <li key={line.id} className="flex gap-5 py-6">
              <Link href={`/produtos/${line.product.slug}`} className="w-24 shrink-0">
                <div className="card-media">
                  <Photo
                    src={line.product.imageUrl}
                    alt={line.product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <Link href={`/produtos/${line.product.slug}`} className="text-[1.05rem] hover:text-clay">
                      {line.product.name}
                    </Link>
                    <p className="mt-1 text-sm text-stone">
                      {[line.color, line.size].filter(Boolean).join(" · ") || line.product.material}
                    </p>
                    <p className="mt-1 text-sm text-stone">
                      {formatPrice(line.product.priceCents)} cada
                    </p>
                  </div>
                  <p className="tabular-nums">{formatPrice(line.product.priceCents * line.quantity)}</p>
                </div>

                <div className="flex items-center gap-4">
                  <QuantityControl line={line} />
                  <form action={removeItemAction}>
                    <input type="hidden" name="itemId" value={line.id} />
                    <button
                      type="submit"
                      className="text-sm text-stone underline decoration-line underline-offset-4 transition-colors hover:text-clay"
                    >
                      Remover
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-line bg-shell p-6 lg:sticky lg:top-36">
          <h2 className="text-[1.3rem]">Resumo</h2>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone">Frete padrão</dt>
              <dd className="tabular-nums">
                {shipping === 0 ? "Grátis" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>

          {missingForFree > 0 ? (
            <p className="mt-4 border border-line bg-bone p-3 text-sm text-stone">
              Faltam {formatPrice(missingForFree)} para o frete grátis.
            </p>
          ) : (
            <p className="mt-4 border border-line bg-bone p-3 text-sm text-stone">
              Frete grátis aplicado neste pedido.
            </p>
          )}

          <Link href="/checkout" className="btn btn-primary mt-6 w-full">
            Finalizar compra
          </Link>

          <p className="mt-4 text-sm text-stone">
            Pagamento via Pix, cartão em até 10x ou boleto. Troca grátis em 30 dias.
          </p>
        </aside>
      </div>
    </div>
  );
}
