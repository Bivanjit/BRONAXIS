/**
 * The BRONAXIS mark, taken from the supplied artwork.
 *
 * scripts/make-images.py crops the mark out of the stacked lockup and lifts it
 * off the white it was drawn on, so it sits on the navy footer without a white
 * plate behind it. It is served at 160px and drawn at 22px, which stays sharp
 * past a 4x display and still costs a few kB.
 *
 * The wordmark beside it is set in the site's own face rather than taken from
 * the lockup: the lockup's own wordmark would render about five pixels tall in
 * a header this height. Decorative here — every call site is inside a link that
 * already names itself.
 */
export function BrandMark({
  className = '',
  priority = false,
}: {
  className?: string
  priority?: boolean
}) {
  return (
    <img
      src="/images/bronaxis-mark.png"
      alt=""
      width={160}
      height={160}
      draggable={false}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={`aspect-square shrink-0 object-contain select-none ${className}`}
    />
  )
}
