type CriterionRatingBarProps = {
  /** From 0 to 1; `null` until the LLM rates the criterion. */
  rating: number | null
  /** Holds the bar's growth back, so the bars of a list fill one after another. */
  delayMs?: number
}

/* The LLM's rating as a bar in the criterion's colour, inside the element that carries its hue. */
export function CriterionRatingBar({ rating, delayMs = 0 }: CriterionRatingBarProps) {
  return (
    <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-muted">
      {rating !== null ? (
        <span
          className="block h-full origin-left animate-[criterion-fill_700ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-full bg-(--criterion-fill) transition-[width] duration-500 ease-out motion-reduce:animate-none motion-reduce:transition-none"
          style={{ width: `${rating * 100}%`, animationDelay: `${delayMs}ms` }}
        />
      ) : (
        <span className="block h-full w-1/3 animate-pulse rounded-full bg-(--criterion-fill)/30 motion-reduce:animate-none" />
      )}
    </span>
  )
}
