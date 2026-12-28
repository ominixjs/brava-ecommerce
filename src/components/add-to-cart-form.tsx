"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addToCartAction, type CartActionState } from "@/app/actions";
import type { ColorOption } from "@/db/schema";

type AddToCartProduct = {
  id: number;
  colors: ColorOption[];
  sizes: string[];
  stock: number;
};

export function AddToCartForm({ product }: { product: AddToCartProduct }) {
  const [state, formAction, pending] = useActionState<CartActionState, FormData>(
    addToCartAction,
    null,
  );
  const [color, setColor] = useState<string | null>(product.colors[0]?.name ?? null);
  const [size, setSize] = useState<string | null>(product.sizes[0] ?? null);
  const [quantity, setQuantity] = useState(1);

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="color" value={color ?? ""} />
      <input type="hidden" name="size" value={size ?? ""} />
      <input type="hidden" name="quantity" value={quantity} />

      {product.colors.length > 0 ? (
        <fieldset>
          <legend className="field-label">Cor · {color}</legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((option) => {
              const active = option.name === color;
              return (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => setColor(option.name)}
                  title={option.name}
                  aria-pressed={active}
                  className={`h-9 w-9 rounded-full border transition-[box-shadow] ${
                    active ? "shadow-[0_0_0_2px_var(--color-bone),0_0_0_3.5px_var(--color-ink)]" : ""
                  }`}
                  style={{ backgroundColor: option.hex, borderColor: "var(--color-line)" }}
                />
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {product.sizes.length > 0 ? (
        <fieldset>
          <legend className="field-label">Medida</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => {
              const active = option === size;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  aria-pressed={active}
                  className={`h-10 px-4 text-sm transition-colors ${
                    active
                      ? "bg-ink text-bone"
                      : "border border-line bg-shell text-stone hover:border-ink hover:text-ink"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center border border-line bg-shell">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="h-full w-11 text-lg text-stone transition-colors hover:text-ink"
            aria-label="Diminuir quantidade"
          >
            −
          </button>
          <span className="w-8 text-center tabular-nums">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(20, value + 1))}
            className="h-full w-11 text-lg text-stone transition-colors hover:text-ink"
            aria-label="Aumentar quantidade"
          >
            +
          </button>
        </div>

        <button
          type="submit"
          className="btn btn-primary h-12 flex-1"
          disabled={pending || product.stock <= 0}
        >
          {pending ? "Adicionando" : product.stock > 0 ? "Adicionar à sacola" : "Sem estoque"}
        </button>
      </div>

      {state ? (
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4 text-sm">
          <span className={state.ok ? "text-stone" : "text-clay"}>{state.message}</span>
          {state.ok ? (
            <Link href="/carrinho" className="underline decoration-line underline-offset-4 hover:text-clay">
              Ver sacola
            </Link>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
