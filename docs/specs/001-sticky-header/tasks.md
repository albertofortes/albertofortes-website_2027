# Implementation Plan: Sticky Header

## Overview

Implement a fixed header component with 3-column CSS grid layout (logo | h1 tagline | hamburger menu), mobile navigation overlay with focus trapping, responsive breakpoint behavior at 768px, and full ARIA accessibility. The header integrates into `layout.tsx` and uses CSS Modules consistent with the project's existing patterns.

## Tasks

- [x] 1. Create Header component structure and CSS Module
  - [x] 1.1 Create `src/app/components/Header.module.css` with all header styles
    - Define `.header` with fixed positioning, full width, max-height 80px, z-index 9999, background `var(--background)`
    - Define `.wrapper` with 3-column CSS grid (`auto 1fr auto`), vertical centering, horizontal padding
    - Define `.logo` link styles (white, no underline, font-weight bold)
    - Define `.tagline` for the center h1 (font-size responsive, text overflow ellipsis, Open Sans)
    - Define `.menuButton` with hamburger icon lines using pseudo-elements/spans
    - Define `.menuButtonOpen` state transforming hamburger lines into an X shape
    - Define `.overlay` for the mobile navigation panel (full-width, positioned below header, hidden by default with opacity/transform transition ≤300ms)
    - Define `.overlayActive` to show the overlay
    - Define `.navList` vertical list styling and `.navLink` with white text, padding, and visible focus indicator (2px solid outline, 3:1 contrast)
    - Add `@media (min-width: 768px)` rules: hide hamburger, show nav links inline, hide overlay
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.7_

  - [x] 1.2 Create `src/app/components/Header.tsx` client component
    - Add `"use client"` directive
    - Define `NAV_LINKS` static array: `[{href: "/", label: "Home"}, {href: "/blog", label: "Blog"}, {href: "/uses", label: "Uses"}]`
    - Implement `isMenuOpen` state with `useState(false)`
    - Render semantic `<header>` containing `<nav aria-label="Navegación principal">`
    - Render 3-column grid wrapper: logo link ("Alberto Fortes" → "/"), `<h1>` tagline, hamburger `<button>`
    - Render mobile overlay `<div>` with `<ul>` of nav links
    - Apply CSS Module classes conditionally based on `isMenuOpen`
    - Set `aria-expanded` and `aria-label` on hamburger button based on menu state
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.4, 5.1, 5.4, 5.5_

- [x] 2. Implement interactive behavior and accessibility
  - [x] 2.1 Add hamburger toggle, Escape key handler, and resize listener
    - Toggle `isMenuOpen` on hamburger button click
    - Add `keydown` event listener: close menu on Escape key press
    - Add `resize` event listener: close menu when `window.innerWidth >= 768`
    - Return focus to hamburger button ref when menu closes (any method)
    - Clean up event listeners in `useEffect` return
    - _Requirements: 2.2, 4.5, 4.6, 5.7, 5.8_

  - [x] 2.2 Implement focus trap logic within Header.tsx
    - Query all focusable elements inside the overlay ref when menu opens
    - On Tab at last focusable element, wrap focus to first
    - On Shift+Tab at first focusable element, wrap focus to last
    - Move focus into menu (first focusable element) when menu opens
    - Disable focus trap when menu closes
    - _Requirements: 5.2, 5.6_

  - [ ]* 2.3 Write property test: Menu toggle round-trip (Property 1)
    - **Property 1: Menu toggle round-trip**
    - Generate random sequences of toggle actions; verify state after N toggles equals `(N % 2 !== 0)`
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 2.2, 4.5**

  - [ ]* 2.4 Write property test: Focus trap containment (Property 2)
    - **Property 2: Focus trap containment**
    - Generate random sequences of Tab/Shift+Tab key presses with random starting focus index; verify focus index always wraps within `[0, focusableElements.length - 1]`
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 5.6**

  - [ ]* 2.5 Write property test: Close restores focus to hamburger button (Property 3)
    - **Property 3: Close restores focus to hamburger button**
    - Generate random close methods (Escape, button click, link click); verify focus always returns to hamburger button
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 5.7, 5.8**

  - [ ]* 2.6 Write property test: ARIA state consistency (Property 5)
    - **Property 5: ARIA state consistency**
    - For any boolean menu state, verify `aria-expanded` and `aria-label` match expected values
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 5.4, 5.5**

- [x] 3. Checkpoint - Verify header component works correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Integrate Header into layout and add body spacer
  - [x] 4.1 Modify `src/app/layout.tsx` to import and render Header
    - Import `Header` from `"./components/Header"`
    - Render `<Header />` as the first child inside `<body>`, before `{children}`
    - _Requirements: 1.4_

  - [x] 4.2 Add body padding-top spacer to prevent Hero occlusion
    - Add `padding-top: 80px` to the body or a wrapper element (in `globals.css` or via a class on body in layout.tsx) to offset content below the fixed header
    - Verify the Hero section begins immediately after the header's bottom edge at Scroll_Offset 0
    - _Requirements: 1.4, 1.5_

  - [ ]* 4.3 Write unit tests for Header rendering and integration
    - Test Header renders `<nav>` with `aria-label="Navegación principal"`
    - Test logo link displays "Alberto Fortes" and points to "/"
    - Test h1 contains the tagline text
    - Test menu starts closed (`aria-expanded="false"`, overlay hidden)
    - Test all navigation links are rendered (Home, Blog, Uses)
    - _Requirements: 2.3, 2.4, 5.1, 5.4_

- [x] 5. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The project uses TypeScript with CSS Modules — no new dependencies needed for core implementation
- `fast-check` will need to be installed as a dev dependency if property tests are implemented
- All ARIA labels are in Spanish as specified in requirements

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2"] },
    { "id": 3, "tasks": ["2.3", "2.4", "2.5", "2.6"] },
    { "id": 4, "tasks": ["4.1", "4.2"] },
    { "id": 5, "tasks": ["4.3"] }
  ]
}
```
