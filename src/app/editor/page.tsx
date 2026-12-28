import type { Metadata } from "next";
import { CatalogEditor } from "@/components/catalog-editor";

export const metadata: Metadata = {
  title: "Editor do catálogo",
  description: "Editar produtos e categorias e salvar o catalogo.json da loja.",
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return <CatalogEditor />;
}
