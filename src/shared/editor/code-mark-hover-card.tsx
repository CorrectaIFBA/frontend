import { type ReactNode, type RefObject, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type CodeMarkHoverCardProps = {
  x: number
  y: number
  /** Lets the hover read where the card is, to tell a pointer heading to it. */
  cardRef: RefObject<HTMLDivElement | null>
  /** The editor's box: the card stays inside it from side to side, off the panels beside the code. */
  boundsRef: RefObject<HTMLElement | null>
  onPointerEnter: () => void
  onPointerLeave: () => void
  children: ReactNode
}

const GAP = 12
const MARGIN = 8

/*
  A card beside the pointer. From side to side it stays over the editor:
  right of the pointer, or left of it when the right has no room, narrowed
  if the editor is narrower than the card. Up and down it stays in the
  viewport: below, or above when only there it fits. Taller than both, it
  takes the roomier side and scrolls inside it; the wheel then moves the
  card, not the code behind it.
*/
export function CodeMarkHoverCard({
  x,
  y,
  cardRef: card,
  boundsRef,
  onPointerEnter,
  onPointerLeave,
  children,
}: CodeMarkHoverCardProps) {
  const [place, setPlace] = useState<{ left: number; top: number; maxHeight: number } | null>(null)

  useLayoutEffect(() => {
    const element = card.current
    if (!element) return

    const bounds = boundsRef.current?.getBoundingClientRect() ?? { left: 0, right: window.innerWidth, width: window.innerWidth }

    // Narrowed before it is measured, so its height is the one it will have.
    element.style.maxWidth = `${Math.max(bounds.width - 2 * MARGIN, 0)}px`

    const width = element.offsetWidth
    const height = element.scrollHeight
    const minimumLeft = bounds.left + MARGIN
    const maximumLeft = bounds.right - width - MARGIN
    const fitsRight = x + GAP <= maximumLeft
    const left = Math.max(minimumLeft, fitsRight ? x + GAP : Math.min(x - GAP - width, maximumLeft))
    const roomBelow = window.innerHeight - y - GAP - MARGIN
    const roomAbove = y - GAP - MARGIN
    const goesBelow = height <= roomBelow || (height > roomAbove && roomBelow >= roomAbove)
    const maxHeight = goesBelow ? roomBelow : roomAbove

    setPlace({ left, top: goesBelow ? y + GAP : y - GAP - Math.min(height, maxHeight), maxHeight })
  }, [x, y, children])

  return createPortal(
    <div
      className="fixed z-50 w-[min(27rem,calc(100vw-1rem))] overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover text-popover-foreground shadow-xl animate-in fade-in-0 zoom-in-[0.98] duration-150 ease-out motion-reduce:animate-none"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      ref={card}
      role="tooltip"
      style={{
        left: place?.left ?? x + GAP,
        top: place?.top ?? y + GAP,
        maxHeight: place?.maxHeight,
        visibility: place ? 'visible' : 'hidden',
      }}
    >
      {children}
    </div>,
    document.body
  )
}
