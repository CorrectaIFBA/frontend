const impactNumberFormat = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
})

/** An evidence's effect on the rating: “+0,70”, “−0,15”; `null` when it does not move the rating. */
export const formatImpact = (impact: number) =>
  Number(impact) === 0 ? null : impactNumberFormat.format(Number(impact)).replace('-', '−')
