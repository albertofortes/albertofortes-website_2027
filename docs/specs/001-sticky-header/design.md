# Design Document: Sticky Header

## Overview

This design describes a fixed header component for the albertofortes.com portfolio site. The header stays pinned to the top of the viewport as the user scrolls, providing persistent navigation. It features a 3-column layout: the site owner's name on the left, an h1 tagline in the center, and a hamburger menu button on the right that expands/collapses a navigation overlay.

The component will be a React Client Component (`"use client"`) because it manages interactive state (menu open/close, focus trapping, keyboard events, and resize listener). It integrates into the existing layout via `layout.tsx` and uses CSS Modules consistent with the project's current styling approach.

## Architecture

```mermaid
graph TD
    A[layout.tsx] --> B[Header - Client Component]
    A --> C[children - page content]
    B --> D[Logo Link - Alberto Fortes]
    B --> E[h1 Tagline]
    B --> F[Hamburger Button]
    B --> G[Mobile Navigation Overlay]
    G --> H[Navigation Links]
```

### Key Decisions

1. **Client Component**: The Header needs `useState`, `useEffect`, event listeners (resize, keydown), and refs for focus trapping. It must be a client component marked with `"use client"`.

2. **CSS Modules**: Matching the existing pattern (Hero.module.css, Footer.module.css), the Header will use `Header.module.css`. The project uses nested CSS with `@media` queries inside selectors — we'll follow the same convention.

3. **No JavaScript for fixed positioning**: The `position: fixed` behavior is entirely CSS. No scroll listeners are needed for the sticky behavior itself.

4. **Body padding-top**: To prevent the Hero from being hidden behind the fixed header, `layout.tsx` will apply a top padding (or the Header component will render a spacer) equal to the header height.

5. **Focus trapping in-house**: Since there are no utility libraries installed and the project is minimal in dependencies, focus trapping will be implemented with a custom hook using `querySelectorAll` on focusable elements within the menu container.

## Components and Interfaces

### Header Component

**File**: `src/app/components/Header.tsx`

```typescript
"use client";

interface HeaderProps {}

// Internal state
// - isMenuOpen: boolean — tracks mobile menu visibility
// - menuRef: RefObject<HTMLElement> — reference to nav overlay for focus trapping

export default function Header(): JSX.Element
```

**Responsibilities**:
- Render the fixed header bar with 3-column grid layout
- Manage hamburger menu open/close state
- Implement focus trapping when mobile menu is open
- Listen for Escape key to close menu
- Listen for viewport resize to auto-close menu at ≥768px
- Apply correct ARIA attributes based on menu state

### Header.module.css

**File**: `src/app/components/Header.module.css`

**Structure**:
- `.header` — fixed positioning, full width, z-index, background, max-height 80px
- `.wrapper` — 3-column CSS grid (`auto 1fr auto`), centered content, padding
- `.logo` — left column, link styling
- `.tagline` — center column, h1 with truncation/font sizing for responsiveness
- `.menuButton` — right column, hamburger icon button
- `.menuButton.open` — X-shape transform state
- `.overlay` — full-viewport navigation panel (mobile), hidden by default
- `.overlay.active` — visible state with transition
- `.navList` — vertical link list inside overlay
- `.navLink` — individual link styling with focus indicators

### Layout Integration

**File modification**: `src/app/layout.tsx`

```typescript
import Header from "./components/Header";

export default function RootLayout({ children }) {
  return (
    <html ...>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
```

A CSS spacer strategy: the body or main content will have `padding-top: 80px` (matching header max-height) to push content below the fixed header. This will be applied via a wrapper class or directly in `globals.css`.

### Focus Trap Hook

**Implemented inline within Header.tsx** (not a separate file, keeping it simple):

```typescript
// useFocusTrap(containerRef: RefObject<HTMLElement>, isActive: boolean)
// - Queries all focusable elements inside containerRef
// - On Tab at last element → wraps to first
// - On Shift+Tab at first element → wraps to last
// - On Escape → calls close callback
```

## Data Models

This feature has no persistent data models. All state is ephemeral UI state:

| State | Type | Default | Description |
|-------|------|---------|-------------|
| `isMenuOpen` | `boolean` | `false` | Whether the mobile navigation overlay is visible |

### Navigation Links Data

Navigation items are defined as a static array within the component:

```typescript
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/uses", label: "Uses" },
] as const;
```

This approach keeps the navigation data co-located with the component. If the site grows, it can be extracted to a shared config file.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Menu toggle round-trip

*For any* sequence of toggle actions on the hamburger menu, an even number of toggles shall always result in the menu being closed (isMenuOpen = false, overlay hidden), and an odd number shall result in the menu being open.

**Validates: Requirements 2.2, 4.5**

### Property 2: Focus trap containment

*For any* sequence of Tab and Shift+Tab key presses while the mobile menu is open, keyboard focus shall cycle within the set of focusable elements inside the menu container — never escaping to elements outside it.

**Validates: Requirements 5.6**

### Property 3: Close restores focus to hamburger button

*For any* method of closing the mobile menu (Escape key, hamburger button click, navigation link click, or viewport resize to ≥768px), keyboard focus shall be returned to the hamburger menu button after the menu closes.

**Validates: Requirements 5.7, 5.8**

### Property 4: Resize to desktop closes mobile menu

*For any* viewport width transition from below 768px to 768px or above while the mobile menu is open, the menu shall close automatically.

**Validates: Requirements 4.6**

### Property 5: ARIA state consistency

*For any* boolean menu state, the hamburger button's `aria-expanded` attribute shall equal `"true"` when the menu is open and `"false"` when closed, and `aria-label` shall be `"Cerrar menú de navegación"` when open or `"Abrir menú de navegación"` when closed.

**Validates: Requirements 5.4, 5.5**

### Property 6: Header height invariant

*For any* viewport width (from 320px to 2560px) and any scroll offset, the header element's rendered height shall not exceed 80px and its position shall remain fixed at the top edge.

**Validates: Requirements 1.5, 1.6**

## Error Handling

This component has minimal error surface since it's a pure UI component with no data fetching or external dependencies.

| Scenario | Handling |
|----------|----------|
| JavaScript disabled | The header renders server-side with menu closed. Navigation links are still accessible in the HTML (the overlay contains the links in the DOM, just visually hidden). Users without JS won't get the toggle behavior but can still see/follow links if we render them in a `<noscript>` fallback or keep them in the DOM. |
| Resize event flood | The resize listener uses no debounce since the only action is a simple boolean state check (`window.innerWidth >= 768`). This is cheap enough to run on every resize event. |
| Focus trap on empty menu | If the nav overlay contains no focusable elements (shouldn't happen, but defensively), the focus trap does nothing and doesn't throw. |

## Testing Strategy

### Unit Tests (Example-based)

- Header renders with correct semantic structure (`<nav>` with `aria-label="Navegación principal"`, `<h1>`)
- Logo link displays "Alberto Fortes" and points to "/"
- h1 contains the tagline text
- Menu starts closed (aria-expanded="false", overlay hidden)
- Clicking hamburger button opens menu (aria-expanded="true", overlay visible)
- Clicking a nav link closes menu
- Header renders all navigation links (Home, Blog, Uses)
- 3-column grid layout renders correctly
- Background color matches --background (#0d090d)
- Focus indicator is visible on nav link focus (2px outline, 3:1 contrast)

### Property-Based Tests

Property-based testing is applicable here for the interactive behavior logic (focus trapping, state transitions, ARIA correctness).

**Library**: `fast-check` (TypeScript PBT library compatible with Jest/Vitest)

**Configuration**: Minimum 100 iterations per property test.

**Tag format**: `Feature: sticky-header, Property {N}: {description}`

Tests to implement:

1. **Feature: sticky-header, Property 1: Menu toggle round-trip** — Generate random sequences of toggle actions; verify state after N toggles equals (N % 2 !== 0).
2. **Feature: sticky-header, Property 2: Focus trap containment** — Generate random sequences of Tab/Shift+Tab key presses with random starting focus index; verify focus index always wraps within [0, focusableElements.length - 1].
3. **Feature: sticky-header, Property 3: Close restores focus** — Generate random close methods (Escape, button click, link click); verify focus always returns to hamburger button.
4. **Feature: sticky-header, Property 5: ARIA state consistency** — For any boolean menu state, verify aria-expanded and aria-label match the expected values.

Properties 4 and 6 are layout-dependent and better tested via integration tests with viewport manipulation rather than pure PBT.

### Integration / Visual Tests

- Verify fixed positioning doesn't obscure Hero content on page load (validates 1.4)
- Verify header stays fixed during scroll (validates 1.1)
- Verify header height never exceeds 80px at various viewport widths (validates Property 6)
- Verify responsive breakpoint behavior: hamburger appears at <768px, inline nav at ≥768px (validates 4.1, 4.2)
- Verify resize from mobile to desktop closes open menu (validates Property 4)
- Verify CSS transitions for menu open/close animation
- Verify hamburger icon transforms to X when menu is open (validates 4.7)

### Accessibility Testing

- Keyboard navigation flow (Tab order through links matches visual order)
- Screen reader announcement of menu state changes
- Color contrast verification (white #fff on #0d090d = ~19.5:1, well above 4.5:1)
- Focus indicator visibility (2px solid outline with 3:1 contrast against adjacent colors)
- Full WCAG 2.1 AA compliance requires manual testing with assistive technologies
