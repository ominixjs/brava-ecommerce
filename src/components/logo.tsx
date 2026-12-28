import Image from "next/image";
import Link from "next/link";
import bravaLogo from "@/assets/brava-logo.png";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center" aria-label="Brava, página inicial">
      <Image src={bravaLogo} alt="BRAVA" priority className="h-7 w-auto md:h-8" />
      <span className="sr-only">{compact ? "" : "Cama, mesa, banho e decoração"}</span>
    </Link>
  );
}
