/* eslint-disable @next/next/no-img-element */
type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

export function Photo({ src, alt, className, eager = false }: PhotoProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
