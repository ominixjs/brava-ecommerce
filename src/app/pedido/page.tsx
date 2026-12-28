import type { Metadata } from "next";
import { OrderView } from "@/components/order-view";

export const metadata: Metadata = { title: "Pedido confirmado" };

// Rota estática: o código vem na query (?code=BRV-XXXXXX) e o pedido é lido
// do localStorage do navegador onde a compra foi feita.
export default function OrderPage() {
  return <OrderView />;
}
