import type { CSSProperties } from 'react'

type CriterionColor = {
  /** OKLCH hue. */
  hue: number
  chroma: number
  /** Added to the fill's lightness: yellows need more light to read as yellow, blues and violets less. */
  lift: number
}

/*
  A criterion's colour comes from its place in the question's list, not its
  id, so two criteria never land on near hues. Neighbours in the list sit
  far apart on the wheel, and the first ones apart most, since a question
  rarely has many. The teal accent (around 165°–205°) is left out, so a
  criterion's colour never reads as a control. Past the last colour the
  list starts again.
*/
const PALETTE: CriterionColor[] = [
  { hue: 255, chroma: 0.17, lift: 0 },
  { hue: 30, chroma: 0.18, lift: 0 },
  { hue: 145, chroma: 0.16, lift: 0.02 },
  { hue: 320, chroma: 0.18, lift: 0 },
  { hue: 85, chroma: 0.15, lift: 0.1 },
  { hue: 290, chroma: 0.17, lift: -0.02 },
  { hue: 55, chroma: 0.16, lift: 0.05 },
  { hue: 230, chroma: 0.13, lift: 0.05 },
  { hue: 350, chroma: 0.15, lift: 0.06 },
  { hue: 115, chroma: 0.15, lift: 0.06 },
  { hue: 10, chroma: 0.17, lift: -0.06 },
  { hue: 270, chroma: 0.15, lift: -0.08 },
]

/** `index` is the criterion's place in the question's list, from 0, in creation order. */
export const criterionColor = (index: number) => PALETTE[((index % PALETTE.length) + PALETTE.length) % PALETTE.length]

export const criterionHue = (index: number) => criterionColor(index).hue

/** Spread on the element that should carry the criterion's colour variables. */
export function criterionTint(index: number) {
  const { hue, chroma, lift } = criterionColor(index)

  return {
    'data-criterion-hue': '',
    style: { '--criterion-hue': hue, '--criterion-chroma': chroma, '--criterion-lift': lift } as CSSProperties,
  }
}
