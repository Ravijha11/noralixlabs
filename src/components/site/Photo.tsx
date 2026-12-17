type PhotoSet = { name: string; widths: [number, number]; media?: string };

const srcSet = (set: PhotoSet, type: string) => set.widths.map((w) => `/redesign/${set.name}-${w}.${type} ${w}w`).join(", ");

/**
 * One of the design team's images, in AVIF and WebP. The sources are listed in docs/redesign/IMAGE_BRIEF.md.
 * A second set with a media query swaps in a different picture for that screen size.
 */
export function Photo({
  sets,
  sizes,
  width,
  height,
  alt,
  caption,
  className = "",
}: {
  sets: PhotoSet[];
  sizes: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  className?: string;
}) {
  const fallback = sets[sets.length - 1];
  return (
    <figure className={`d-photo ${className}`}>
      <picture>
        {sets.flatMap((set) =>
          ["avif", "webp"].map((type) => (
            <source key={set.name + type} type={`image/${type}`} media={set.media} srcSet={srcSet(set, type)} sizes={sizes} />
          )),
        )}
        <img src={`/redesign/${fallback.name}-${fallback.widths[0]}.webp`} width={width} height={height} alt={alt} aria-hidden={alt === "" ? true : undefined} loading="lazy" decoding="async" />
      </picture>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
