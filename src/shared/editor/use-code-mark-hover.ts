import { useEffect, useRef, useState } from 'react'
import { type CodeMark, markCovers } from '@/shared/editor/code-marks'
import type { monaco } from '@/shared/editor/monaco'

export type CodeMarkHover = {
  markIds: string[]
  /** Where the card is anchored, in viewport pixels. */
  x: number
  y: number
}

/** Time to reach the card after leaving the marks, and to come back after leaving the card. */
const HOLD_MS = 2_000
/** Rest on marks before their card opens, so a pointer passing over them opens nothing. */
const OPEN_DELAY_MS = 600
/** Pixels per millisecond: a flick of the hand. */
const ABRUPT_SPEED = 2
/** Pixels per millisecond: faster than this towards the card, the pointer is on its way there. */
const FLICK_SPEED = 0.8
/** Pixels from the anchor past which the card follows anyway. */
const LONG_DISTANCE = 240

type PointerSample = { x: number; y: number; time: number }

/*
  The marks under the pointer, and a card about them that is easy to reach:
  - leaving the marks, the editor or the card, the card stays for a while,
    so a pointer on short marks has time to reach it and scroll it;
  - over the same marks, the card stays put; it follows the pointer only
    after a flick or a long way, and never while the pointer heads to it;
  - a card opens, or other marks replace it (even while it is held), only
    once the pointer rests on them a moment, and never while it flicks
    across them to the card.
*/
export function useCodeMarkHover(editor: monaco.editor.IStandaloneCodeEditor | null, marks: CodeMark[] | undefined) {
  const [hover, setHover] = useState<CodeMarkHover | null>(null)
  const marksRef = useRef(marks)
  const hoverRef = useRef(hover)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const isHiding = useRef(false)
  const isInCard = useRef(false)
  const lastSample = useRef<PointerSample | null>(null)

  marksRef.current = marks
  hoverRef.current = hover

  // The marks waiting out the open delay; moving over them does not restart it.
  const pendingHover = useRef<CodeMarkHover | null>(null)

  const cancelTimer = () => {
    window.clearTimeout(timer.current)
    isHiding.current = false
    pendingHover.current = null
  }

  // The card opens where the pointer is when the delay ends.
  const openLater = (next: CodeMarkHover) => {
    const isSamePending = pendingHover.current?.markIds.join() === next.markIds.join()

    if (!isSamePending) cancelTimer()
    pendingHover.current = next
    if (isSamePending) return

    timer.current = window.setTimeout(() => {
      const target = pendingHover.current

      pendingHover.current = null
      setHover(target)
    }, OPEN_DELAY_MS)
  }

  // A hide already on its way is not pushed back by further moves.
  const hideLater = () => {
    if (isHiding.current) return

    cancelTimer()
    isHiding.current = true
    timer.current = window.setTimeout(() => {
      isHiding.current = false
      setHover(null)
    }, HOLD_MS)
  }

  /** Whether the pointer moves towards the card's middle. */
  const headsToCard = (from: PointerSample, to: PointerSample) => {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return false

    const towardX = rect.left + rect.width / 2 - from.x
    const towardY = rect.top + rect.height / 2 - from.y

    return (to.x - from.x) * towardX + (to.y - from.y) * towardY > 0
  }

  useEffect(() => {
    if (!editor) return

    const subscriptions = [
      editor.onMouseMove((event) => {
        if (isInCard.current) return

        const position = event.target.position
        // Marks of one id may cover the position twice; the card lists each id once.
        const markIds = position
          ? [
              ...new Set(
                (marksRef.current ?? [])
                  .filter((mark) => markCovers(mark, position.lineNumber, position.column))
                  .map((mark) => mark.id)
              ),
            ]
          : []
        const current = hoverRef.current
        const { clientX, clientY } = event.event.browserEvent
        const sample = { x: clientX, y: clientY, time: performance.now() }
        const previous = lastSample.current
        const isHeadingToCard = Boolean(current && previous && headsToCard(previous, sample))
        const speed = previous
          ? Math.hypot(sample.x - previous.x, sample.y - previous.y) / Math.max(sample.time - previous.time, 1)
          : 0

        lastSample.current = sample
        if (!markIds.length) return current ? hideLater() : cancelTimer()

        if (current && current.markIds.join() === markIds.join()) {
          cancelTimer()
          if (isHeadingToCard || !previous) return

          const distance = Math.hypot(sample.x - current.x, sample.y - current.y)

          if (speed > ABRUPT_SPEED || distance > LONG_DISTANCE) setHover({ ...current, x: clientX, y: clientY })

          return
        }
        if (isHeadingToCard && speed > FLICK_SPEED) return

        openLater({ markIds, x: clientX, y: clientY })
      }),
      editor.onMouseLeave(() => {
        lastSample.current = null
        if (hoverRef.current && !isInCard.current) hideLater()
      }),
      editor.onDidScrollChange(() => {
        if (isInCard.current) return

        cancelTimer()
        setHover(null)
      }),
    ]

    return () => {
      window.clearTimeout(timer.current)
      for (const subscription of subscriptions) subscription.dispose()
    }
  }, [editor])

  const card = {
    ref: cardRef,
    onPointerEnter: () => {
      isInCard.current = true
      cancelTimer()
    },
    onPointerLeave: () => {
      isInCard.current = false
      hideLater()
    },
  }

  return { hover, card }
}
