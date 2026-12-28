"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { clearCart, type ResolvedCartLine } from "@/lib/cart";
import { generateOrderCode, saveOrder } from "@/lib/orders";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  EXPRESS_SHIPPING_CENTS,
  STANDARD_SHIPPING_CENTS,
  formatPrice,
  shippingCentsFor,
} from "@/lib/format";

const shippingOptions = [
  {
    value: "standard",
    label: "Entrega padrão · 5 a 9 dias úteis",
    note: `Grátis acima de ${formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)}, senão ${formatPrice(STANDARD_SHIPPING_CENTS)}`,
  },
  {
    value: "express",
    label: "Entrega expressa · 2 a 4 dias úteis",
    note: `${formatPrice(EXPRESS_SHIPPING_CENTS)} para todo o Brasil`,
  },
];

const paymentOptions = [
  { value: "pix", label: "Pix", note: "Aprovação na hora" },
  { value: "cartao", label: "Cartão de crédito", note: "Até 10x sem juros" },
  { value: "boleto", label: "Boleto", note: "Pedido liberado em 2 dias úteis" },
];

const required: Array<[string, string]> = [
  ["customerName", "Informe seu nome completo."],
  ["email", "Informe um e-mail válido."],
  ["zip", "Informe o CEP."],
  ["street", "Informe a rua."],
  ["number", "Informe o número."],
  ["city", "Informe a cidade."],
  ["state", "Informe o estado."],
];

export function CheckoutForm({
  subtotalCents,
  lines,
}: {
  subtotalCents: number;
  lines: ResolvedCartLine[];
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shippingMethod, setShippingMethod] = useState("standard");
  const shipping = shippingCentsFor(subtotalCents, shippingMethod);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    for (const key of [
      "customerName", "email", "phone", "zip", "street", "number",
      "complement", "district", "city", "state",
      "shippingMethod", "paymentMethod", "notes",
    ]) {
      values[key] = (formData.get(key) ?? "").toString().trim();
    }

    const nextErrors: Record<string, string> = {};
    for (const [field, message] of required) {
      if (!values[field]) nextErrors[field] = message;
    }
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
      nextErrors.email = "Informe um e-mail válido.";
    }
    if (values.zip && !/^\d{5}-?\d{3}$/.test(values.zip)) {
      nextErrors.zip = "Use o formato 00000-000.";
    }
    if (!lines.length) {
      setErrors({ form: "Sua sacola está vazia." });
      return;
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const method = values.shippingMethod === "express" ? "express" : "standard";
    const shippingCents = shippingCentsFor(subtotalCents, method);
    const code = generateOrderCode();
    saveOrder({
      code,
      customerName: values.customerName,
      email: values.email,
      phone: values.phone,
      zip: values.zip,
      street: values.street,
      number: values.number,
      complement: values.complement,
      district: values.district,
      city: values.city,
      state: values.state.slice(0, 2).toUpperCase(),
      shippingMethod: method,
      paymentMethod: values.paymentMethod || "pix",
      notes: values.notes,
      subtotalCents,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
      status: "confirmado",
      createdAt: new Date().toISOString(),
      items: lines.map((line) => ({
        name: line.product.name,
        slug: line.product.slug,
        imageUrl: line.product.imageUrl,
        priceCents: line.product.priceCents,
        quantity: line.quantity,
        color: line.color,
        size: line.size,
      })),
    });
    clearCart();
    router.push(`/pedido/?code=${code}`);
  };

  const error = (field: string) =>
    errors[field] ? <p className="mt-1 text-sm text-clay">{errors[field]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <div className="space-y-10">
        <section>
          <h2 className="text-[1.3rem]">Seus dados</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="customerName">
                Nome completo
              </label>
              <input id="customerName" name="customerName" className="field" autoComplete="name" />
              {error("customerName")}
            </div>
            <div>
              <label className="field-label" htmlFor="email">
                E-mail
              </label>
              <input id="email" name="email" type="email" className="field" autoComplete="email" />
              {error("email")}
            </div>
            <div>
              <label className="field-label" htmlFor="phone">
                Telefone
              </label>
              <input id="phone" name="phone" className="field" placeholder="(11) 99999-9999" autoComplete="tel" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-[1.3rem]">Endereço de entrega</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-6">
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="zip">
                CEP
              </label>
              <input id="zip" name="zip" className="field" placeholder="00000-000" autoComplete="postal-code" />
              {error("zip")}
            </div>
            <div className="md:col-span-4">
              <label className="field-label" htmlFor="street">
                Rua
              </label>
              <input id="street" name="street" className="field" autoComplete="address-line1" />
              {error("street")}
            </div>
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="number">
                Número
              </label>
              <input id="number" name="number" className="field" autoComplete="address-line2" />
              {error("number")}
            </div>
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="complement">
                Complemento
              </label>
              <input id="complement" name="complement" className="field" placeholder="Apto, bloco" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="district">
                Bairro
              </label>
              <input id="district" name="district" className="field" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label" htmlFor="city">
                Cidade
              </label>
              <input id="city" name="city" className="field" autoComplete="address-level2" />
              {error("city")}
            </div>
            <div className="md:col-span-2">
              <label className="field-label" htmlFor="state">
                Estado
              </label>
              <input id="state" name="state" className="field" placeholder="SP" maxLength={2} autoComplete="address-level1" />
              {error("state")}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-[1.3rem]">Entrega</h2>
          <div className="mt-5 space-y-3">
            {shippingOptions.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                  shippingMethod === option.value ? "border-ink bg-shell" : "border-line bg-shell hover:border-stone"
                }`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value={option.value}
                  checked={shippingMethod === option.value}
                  onChange={() => setShippingMethod(option.value)}
                  className="mt-1 accent-[#1b1917]"
                />
                <span>
                  <span className="block text-[0.95rem]">{option.label}</span>
                  <span className="block text-sm text-stone">{option.note}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-[1.3rem]">Pagamento</h2>
          <div className="mt-5 space-y-3">
            {paymentOptions.map((option, index) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 border border-line bg-shell p-4 transition-colors hover:border-stone"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  defaultChecked={index === 0}
                  className="accent-[#1b1917]"
                />
                <span>
                  <span className="block text-[0.95rem]">{option.label}</span>
                  <span className="block text-sm text-stone">{option.note}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section>
          <label className="field-label" htmlFor="notes">
            Observação (opcional)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            className="field"
            placeholder="Informações para a entrega, embalagem para presente, etc."
          />
        </section>
      </div>

      <aside className="h-fit border border-line bg-shell p-6 lg:sticky lg:top-36">
        <h2 className="text-[1.3rem]">Resumo do pedido</h2>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone">Frete</dt>
            <dd className="tabular-nums">{shipping === 0 ? "Grátis" : formatPrice(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(subtotalCents + shipping)}</dd>
          </div>
        </dl>

        <button type="submit" className="btn btn-primary mt-6 w-full">
          Confirmar pedido
        </button>

        {errors.form ? <p className="mt-4 text-sm text-clay">{errors.form}</p> : null}

        <p className="mt-4 text-sm text-stone">
          Ao confirmar, o resumo fica salvo neste navegador. Pode trocar qualquer peça em
          até 30 dias.
        </p>
      </aside>
    </form>
  );
}
