/**
 * A supplied render mounted in the site's own vocabulary: corner brackets, a
 * hairline around the image, and a caption row read as a datasheet — the same
 * treatment the About portrait gets, so a render never arrives looking like
 * stock art dropped into the page.
 *
 * `width` and `height` are the file's real pixel dimensions and the image is
 * left at `height: auto`, so it can never be stretched and the space it will
 * occupy is known before it loads. Everything here is below the fold, so every
 * plate loads lazily.
 */
export function Plate({
  src,
  alt,
  width,
  height,
  label,
  note,
  className,
  sizes,
}: {
  src: string
  alt: string
  width: number
  height: number
  /** Left of the caption rule: what the drawing shows. */
  label: string
  /** Right of the caption rule: its status. Say so when it is illustrative. */
  note?: string
  className?: string
  sizes?: string
}) {
  return (
    <figure className={`frame lift bg-paper p-2.5 sm:p-3 ${className ?? ''}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full rounded-[2px] border border-rule"
      />
      <figcaption className="mt-3.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-rule pt-3.5">
        <p className="label text-ink">{label}</p>
        {note ? <p className="label text-muted">{note}</p> : null}
      </figcaption>
    </figure>
  )
}
