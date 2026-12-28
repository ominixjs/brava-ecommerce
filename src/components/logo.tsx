import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-baseline gap-[0.55rem]" aria-label="Brava, página inicial">
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="translate-y-[1px]"
      >
        <rect x="0.75" y="0.75" width="7.5" height="7.5" stroke="currentColor" strokeWidth="1.2" />
        <rect x="11.75" y="0.75" width="7.5" height="7.5" stroke="currentColor" strokeWidth="1.2" />
        <rect x="0.75" y="11.75" width="7.5" height="7.5" stroke="currentColor" strokeWidth="1.2" />
        <rect x="11.75" y="11.75" width="7.5" height="7.5" fill="#A8563A" />
      </svg>
      <span
        className="font-display text-[1.35rem] leading-none tracking-[0.24em] text-ink transition-colors group-hover:text-clay md:text-[1.5rem]"
        style={{ fontVariationSettings: "'wght' 400" }}
      >
        BRAVA
      </span>
      <span className="sr-only">{compact ? "" : "Cama, mesa, banho e decoração"}</span>
    </Link>
  );
}
