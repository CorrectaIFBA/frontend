const weightFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
const shareFormat = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })

export const formatWeight = (weight: number) => weightFormat.format(weight)
export const formatShare = (share: number) => shareFormat.format(share)

/** Accepts the decimal comma too. Returns null for anything that is not a weight above zero. */
export function parseWeight(text: string) {
  const normalized = text.trim().replace(',', '.')
  if (!/^\d*\.?\d+$/.test(normalized)) return null
  const weight = Number(normalized)
  return weight > 0 ? weight : null
}
