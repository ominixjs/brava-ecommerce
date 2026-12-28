import Link from "next/link";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { readCartId } from "@/lib/cart";
import { getCartLines } from "@/lib/data";

export const metadata: Metadata = { title: "Finalizar compra" };

export default async function CheckoutPage() {
  const cartId = await readCartId();
  const lines = await getCartLines(cartId);
  const subtotal = lines.reduce((total, line) => total + line.product.priceCents * line.quantity, 0);

  return (
    <div className="shell py-12">
      <h1 className="text-[clamp(1.9rem,4vw,2.6rem)]">Finalizar compra</h1>

      {lines.length ? (
        <>
          <p className="mt-3 max-w-xl text-stone">
            {lines.length} {lines.length === 1 ? "peça" : "peças"} na sacola ·{" "}
            <Link href="/carrinho" className="underline decoration-line underline-offset-4 hover:text-ink">
              revisar sacola
            </Link>
          </p>
          <div className="mt-10">
            <CheckoutForm subtotalCents={subtotal} />
          </div>
        </>
      ) : (
        <div className="mt-10 border border-line bg-shell p-10 text-center">
          <p className="text-lg">Sua sacola está vazia.</p>
          <p className="mt-2 text-sm text-stone">Adicione peças antes de finalizar.</p>
          <Link href="/produtos" className="btn btn-primary mt-6">
            Ver produtos
          </Link>
        </div>
      )}
    </div>
  );
}
