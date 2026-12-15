"use client"

import * as React from "react"

// Lists of a Select or Combobox open inside the form: they push the fields below them down
// instead of covering their labels. Base UI wants to float them, so these classes put them back in the page.
export const IN_FLOW = "static! isolate z-10 w-full! transform-none!"

/** The place in the form where the list opens. `display: contents` keeps it from adding a gap while closed. */
export function useInFlowSlot() {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null)
  return { container, slot: <div ref={setContainer} className="contents *:contents" /> }
}

/** Put this in the list: when it opens partly off the screen, the page scrolls until it is visible. */
export function RevealWhenOpen({ open }: { open: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    if (open) ref.current?.parentElement?.scrollIntoView({ block: "nearest" })
  }, [open])
  return <span ref={ref} hidden />
}
