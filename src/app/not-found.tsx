import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-24 text-center">
      <p className="eyebrow">Erro 404</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Não encontramos esta página.</h1>
      <p className="mt-3 text-stone">O endereço pode ter mudado ou a peça saiu do catálogo.</p>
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
