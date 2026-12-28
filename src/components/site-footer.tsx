import Image from "next/image";
import Link from "next/link";
import iconeInstagram from "@/assets/icone-instagram.png";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

const helpLinks = [
  { href: "/ajuda#frete", label: "Frete e prazos" },
  { href: "/ajuda#trocas", label: "Trocas e devoluções" },
  { href: "/ajuda#pagamento", label: "Formas de pagamento" },
  { href: "/ajuda#cuidados", label: "Cuidados com o tecido" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-shell">
      <div className="shell grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone">
            Qualidade e variedade em produtos nacionais e internacionais, com conforto,
            estilo e preços que cabem no seu bolso.
          </p>
          <a
            href="https://www.instagram.com/bravacasaedecoracao/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-stone transition-colors hover:text-ink"
          >
            <Image src={iconeInstagram} alt="" className="h-5 w-5" />
            @bravacasaedecoracao
          </a>
          <NewsletterForm />
        </div>

        <div>
          <p className="eyebrow">Categorias</p>
          <ul className="mt-4 space-y-2 text-sm">
            {["cama", "banho", "mesa", "decoracao"].map((slug) => (
              <li key={slug}>
                <Link
                  href={`/produtos?categoria=${slug}`}
                  className="capitalize text-stone transition-colors hover:text-ink"
                >
                  {slug === "decoracao" ? "Decoração" : slug}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Ajuda</p>
          <ul className="mt-4 space-y-2 text-sm">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-stone transition-colors hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-col gap-2 py-6 text-[0.75rem] text-stone md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Brava Home · CNPJ 51.204.880/0001-17</p>
          <p>
            Atendimento de segunda a sábado, das 9h às 18h · ola@bravahome.com.br ·{" "}
            <Link href="/editor" className="underline decoration-line underline-offset-4 hover:text-ink">
              Editor do catálogo
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
