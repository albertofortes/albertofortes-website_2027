import { beforeEach, describe, expect, it, vi } from 'vitest'
import { connectMenuDismissal, NARROW_QUERY } from './header-menu'

/** Just enough of an element to ask "is it in this region?" and "is it in a link?". */
class FakeElement {
  readonly nodeType = 1
  readonly tagName: string
  readonly nodeName: string
  readonly parentElement: FakeElement | null
  readonly parentNode: FakeElement | null

  constructor(tag: string, parent: FakeElement | null = null) {
    this.tagName = this.nodeName = tag.toUpperCase()
    this.parentElement = this.parentNode = parent
  }

  contains(node: unknown): boolean {
    for (let current = node as FakeElement | null; current; current = current.parentElement) {
      if (current === this) return true
    }
    return false
  }

  matches(selector: string): boolean {
    return selector.split(',').some((part) => part.trim().replace(/\[href\]$/, '').toUpperCase() === this.tagName)
  }

  closest(selector: string): FakeElement | null {
    return this.matches(selector) ? this : (this.parentElement?.closest(selector) ?? null)
  }
}

// header > (logo, nav > (button > svg, switcher, menu > (link > span, padding)), main)
const header = new FakeElement('header')
const logo = new FakeElement('a', header)
const nav = new FakeElement('nav', header)
const button = new FakeElement('button', nav)
const icon = new FakeElement('svg', button)
const switcher = new FakeElement('a', nav)
const menu = new FakeElement('div', nav)
const link = new FakeElement('a', menu)
const linkChild = new FakeElement('span', link)
const content = new FakeElement('main')

function setup() {
  const events = new EventTarget()
  const history = new EventTarget()
  const narrow = Object.assign(new EventTarget(), { matches: true })
  const close = vi.fn()
  const focus = vi.fn()
  const disconnect = connectMenuDismissal({
    events,
    history,
    narrow,
    nav,
    button: { contains: (node) => button.contains(node), focus },
    menu,
    close,
  })

  function dispatch(to: EventTarget, type: string, properties: Record<string, unknown> = {}) {
    const event = new Event(type, { cancelable: true })
    for (const [name, value] of Object.entries(properties)) {
      Object.defineProperty(event, name, { value })
    }
    to.dispatchEvent(event)
    return event
  }

  function widen(matches: boolean) {
    narrow.matches = matches
    dispatch(narrow, 'change', { matches })
  }

  return { events, history, close, focus, disconnect, dispatch, widen }
}

let menuEvents: ReturnType<typeof setup>

beforeEach(() => {
  menuEvents = setup()
})

describe('NARROW_QUERY', () => {
  it('includes the 834px limit (spec 013, 1.1)', () => {
    expect(NARROW_QUERY).toBe('(max-width: 834px)')
  })
})

describe('connecting', () => {
  it('does not close or move the focus by itself (spec 013, 2.1)', () => {
    expect(menuEvents.close).not.toHaveBeenCalled()
    expect(menuEvents.focus).not.toHaveBeenCalled()
  })
})

describe('Escape', () => {
  it.each([
    ['the button', button], ['the language switcher', switcher], ['a menu link', link], ['the page', content],
  ])('closes and returns the focus to the button from %s (spec 013, 2.4)', (_, target) => {
    menuEvents.dispatch(menuEvents.events, 'keydown', { key: 'Escape', target })

    expect(menuEvents.close).toHaveBeenCalled()
    expect(menuEvents.focus).toHaveBeenCalled()
  })

  it.each(['Enter', ' ', 'ArrowDown', 'a'])('is the only key that closes, not "%s" (spec 013, 2.4)', (key) => {
    menuEvents.dispatch(menuEvents.events, 'keydown', { key, target: link })

    expect(menuEvents.close).not.toHaveBeenCalled()
    expect(menuEvents.focus).not.toHaveBeenCalled()
  })

  it.each([false, true])('leaves Tab alone, with Shift %s: no focus trap (spec 013, 2.8)', (shiftKey) => {
    for (const target of [button, switcher, link]) {
      const event = menuEvents.dispatch(menuEvents.events, 'keydown', { key: 'Tab', shiftKey, target })
      expect(event.defaultPrevented).toBe(false)
    }
    expect(menuEvents.close).not.toHaveBeenCalled()
    expect(menuEvents.focus).not.toHaveBeenCalled()
  })
})

describe.each(['pointerup', 'click'])('%s', (type) => {
  it.each([
    ['the page content', content], ['the name of the header', logo],
    ['the blank area of the navigation', nav], ['the language switcher', switcher],
  ])('closes on %s, without cancelling it (spec 013, 2.5)', (_, target) => {
    const event = menuEvents.dispatch(menuEvents.events, type, { target })

    expect(menuEvents.close).toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
    expect(menuEvents.focus).not.toHaveBeenCalled()
  })

  it.each([
    ['the button', button], ['the icon of the button', icon], ['the panel', menu],
  ])('does not close on %s (spec 013, 2.5)', (_, target) => {
    menuEvents.dispatch(menuEvents.events, type, { target })

    expect(menuEvents.close).not.toHaveBeenCalled()
  })
})

describe('language switcher', () => {
  it('closes on a click without pointer events, as with Enter (spec 013, 3.5)', () => {
    const event = menuEvents.dispatch(menuEvents.events, 'click', { target: switcher })

    expect(menuEvents.close).toHaveBeenCalled()
    // The switcher itself decides whether to navigate (specs 003 and 011, 6.8)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('links of the menu', () => {
  it.each([['the link', link], ['an element inside the link', linkChild]])(
    'closes on a click on %s and lets it navigate (spec 013, 3.2)',
    (_, target) => {
      const event = menuEvents.dispatch(menuEvents.events, 'click', { target })

      expect(menuEvents.close).toHaveBeenCalled()
      expect(event.defaultPrevented).toBe(false)
    }
  )

  it('waits for the click: releasing the pointer on a link does not close (spec 013, 3.2)', () => {
    menuEvents.dispatch(menuEvents.events, 'pointerup', { target: link })

    expect(menuEvents.close).not.toHaveBeenCalled()
  })
})

describe('focus', () => {
  it.each([['the name of the header', logo], ['the page content', content]])(
    'closes when it moves to %s, without pulling it back (spec 013, 2.6)',
    (_, target) => {
      menuEvents.dispatch(menuEvents.events, 'focusin', { target })

      expect(menuEvents.close).toHaveBeenCalled()
      expect(menuEvents.focus).not.toHaveBeenCalled()
    }
  )

  it.each([['the button', button], ['the language switcher', switcher], ['a menu link', link]])(
    'does not close when it moves to %s (spec 013, 2.6)',
    (_, target) => {
      menuEvents.dispatch(menuEvents.events, 'focusin', { target })

      expect(menuEvents.close).not.toHaveBeenCalled()
    }
  )
})

describe('scrolling', () => {
  it.each(['pointerdown', 'pointercancel', 'touchstart', 'touchmove', 'wheel', 'scroll'])(
    'neither closes nor blocks "%s" on the page (spec 013, 2.8)',
    (type) => {
      const event = menuEvents.dispatch(menuEvents.events, type, { target: content })

      expect(menuEvents.close).not.toHaveBeenCalled()
      expect(event.defaultPrevented).toBe(false)
    }
  )
})

describe('width', () => {
  it('closes when it goes above the limit (spec 013, 1.5)', () => {
    menuEvents.widen(false)

    expect(menuEvents.close).toHaveBeenCalled()
  })

  it('does not close when it becomes narrow (spec 013, 1.5)', () => {
    menuEvents.widen(true)

    expect(menuEvents.close).not.toHaveBeenCalled()
  })
})

describe('history', () => {
  // The design traces popstate to 1.4: the page reached with back or forward shows the menu closed
  it('closes on back or forward (spec 013, 1.4)', () => {
    menuEvents.dispatch(menuEvents.history, 'popstate')

    expect(menuEvents.close).toHaveBeenCalled()
  })
})

describe('cleanup', () => {
  it('removes every listener, so a closed menu reacts to nothing (spec 013, 2.2)', () => {
    menuEvents.disconnect()

    menuEvents.dispatch(menuEvents.events, 'keydown', { key: 'Escape', target: link })
    menuEvents.dispatch(menuEvents.events, 'pointerup', { target: content })
    menuEvents.dispatch(menuEvents.events, 'click', { target: content })
    menuEvents.dispatch(menuEvents.events, 'click', { target: link })
    menuEvents.dispatch(menuEvents.events, 'focusin', { target: content })
    menuEvents.widen(false)
    menuEvents.dispatch(menuEvents.history, 'popstate')

    expect(menuEvents.close).not.toHaveBeenCalled()
    expect(menuEvents.focus).not.toHaveBeenCalled()
  })
})
