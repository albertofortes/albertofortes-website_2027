// Automatic dismissal of the header menu (spec 013), kept out of React so it runs in Node tests

/** The menu exists up to tablet portrait; `Header.module.css` uses the same query */
export const NARROW_QUERY = '(max-width: 834px)'

type Region = { contains(node: Node | null): boolean }

export function connectMenuDismissal({ events, history, narrow, nav, button, menu, close }: {
  events: EventTarget
  history: EventTarget
  narrow: EventTarget & { matches: boolean }
  nav: Region
  button: Region & { focus(): void }
  menu: Region
  close: () => void
}): () => void {
  const controller = new AbortController()
  const listen = (target: EventTarget, type: string, listener: (event: Event) => void) =>
    target.addEventListener(type, listener, { signal: controller.signal })
  const isOutside = (node: Node | null) => !button.contains(node) && !menu.contains(node)

  listen(events, 'keydown', (event) => {
    if ((event as KeyboardEvent).key !== 'Escape') return
    close()
    button.focus()
  })
  // `pointerup`, not `pointerdown`: scrolling on touch screens must not close the menu
  listen(events, 'pointerup', (event) => {
    if (isOutside(event.target as Node | null)) close()
  })
  // `click` covers keyboard activation and the links of the menu
  listen(events, 'click', (event) => {
    const target = event.target as Element | null
    if (isOutside(target) || target?.closest('a')) close()
  })
  // `focusin`, not `focusout`: Safari does not focus buttons or links on click
  listen(events, 'focusin', (event) => {
    if (!nav.contains(event.target as Node | null)) close()
  })
  listen(narrow, 'change', () => {
    if (!narrow.matches) close()
  })
  listen(history, 'popstate', close)

  return () => controller.abort()
}
