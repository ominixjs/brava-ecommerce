"use client";

import { useCart } from "@/lib/cart";

export function CartCount() {
  const { count } = useCart();
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full border border-line bg-shell px-1 text-[0.7rem] tabular-nums">
      {count}
    </span>
  );
}
