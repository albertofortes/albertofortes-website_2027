# Requirements Document

## Introduction

This document defines the requirements for a fixed (sticky) header on the albertofortes.com portfolio site. The header will remain visible at the top of the viewport as the user scrolls, providing persistent navigation across all page sections. The site is built with Next.js 16, React 19, TypeScript, and CSS Modules without Tailwind and Vanilla CSS.

## Glossary

- **Header**: The fixed navigation bar component rendered at the top of the viewport.
- **Menu**: An hamburguer menu that expands links to pages: home, blog index (nothing yet), uses (nothing yet).
- **Viewport**: The visible area of the browser window.
- **Scroll_Offset**: The vertical distance (in pixels) the page has been scrolled from the top.

## Requirements

### Requirement 1: Fixed Positioning

**User Story:** As a visitor, I want the header to remain visible at the top of the screen while I scroll, so that I always have access to navigation.

#### Acceptance Criteria

1. THE Header SHALL remain fixed at the top edge (0px offset) of the Viewport regardless of Scroll_Offset.
2. THE Header SHALL span the full width (100%) of the Viewport.
3. THE Header SHALL appear above all other page content by occupying the highest stacking context, ensuring no other element on the page renders above it.
4. WHEN the page loads at Scroll_Offset 0, THE page content below the Header SHALL begin immediately after the Header's bottom edge, so that no part of the Hero section is hidden behind the Header.
5. THE Header SHALL have a maximum height of 80px to ensure it does not consume more than 10% of a standard viewport (800px height).
6. WHILE the Viewport is resized, THE Header SHALL maintain its fixed position at the top edge and full-width span without layout shifts or repositioning delays.

### Requirement 2: Menu

**User Story:** As a visitor, I want to see a hamburguer menu which can expand/collapse. This menu has a list with several links to pages such as home, blog, uses, etc

#### Acceptance Criteria

1. THE Header SHALL display a collapse menu at the headers right side with a list of pages such as home, blog, uses, etc. This menu is collapsed by default
2. WHEN a visitor clicks the menu button, the menu expands. When the user clicks in any other link or any other place, the menu collapses 
3. THE Header SHALL display the site owner name ("Alberto Fortes") at the header's ledt side, as a clickable link that links to home.
4. At the center of the header this sentence inside a h1 tag: Senior Frontend & Full Stack Developer · UI/UX Designer · AI-Driven Product Builder 

### Requirement 3: Visual Appearance

**User Story:** As a visitor, I want the header to look consistent with the site's dark aesthetic, so that navigation feels integrated with the overall design.

#### Acceptance Criteria

1. THE Header SHALL use a solid (fully opaque) background color matching the site's dark theme variable (--background: #0d090d).
2. THE Header SHALL use the site's configured sans-serif font (Open Sans via --font-sans) with a base font size between 14px and 18px for Navigation_Links.
3. THE Header SHALL display text in the site's foreground color (--foreground: #fff), providing a minimum contrast ratio of 4.5:1 against the background.
4. the header has 3 columns: albertofortes link at the left side; h1 tag at the middle; the hamburguer menu at the right side

### Requirement 4: Responsive Behavior

**User Story:** As a visitor on a mobile device, I want the header to adapt to smaller screens, so that navigation remains usable on any device.

#### Acceptance Criteria

1. WHILE the Viewport width is 768px or greater, THE Header SHALL display all Navigation_Links inline in a horizontal layout.
2. WHILE the Viewport width is less than 768px, THE Header SHALL collapse Navigation_Links into a hamburger menu icon button.
3. WHEN the visitor taps the hamburger menu icon, THE Header SHALL reveal the Navigation_Links in a full-width vertical overlay that covers the viewport below the Header.
4. WHEN the visitor taps a Navigation_Link in the mobile menu, THE Header SHALL close the mobile menu and smooth-scroll to the corresponding Page_Section.
5. WHEN the visitor taps the hamburger menu icon while the mobile menu is open, THE Header SHALL close the mobile menu and toggle the icon to its closed state.
6. IF the Viewport width changes to 768px or greater while the mobile menu is open, THEN THE Header SHALL close the mobile menu and display all Navigation_Links inline.
7. WHILE the mobile menu is open, THE Header SHALL display the hamburger icon in a visually distinct state (e.g., transformed to an "X" shape) to indicate the menu can be closed.

### Requirement 5: Accessibility

**User Story:** As a visitor using assistive technology, I want the header to be navigable with a keyboard and screen reader, so that I can access all sections of the site.

#### Acceptance Criteria

1. THE Header SHALL use a semantic `<nav>` element with an accessible label (aria-label="Navegación principal").
2. THE Header SHALL allow keyboard navigation through all Navigation_Links using the Tab key in a logical order matching the visual left-to-right layout.
3. WHEN a Navigation_Link receives focus, THE Header SHALL display a visible focus indicator with a minimum contrast ratio of 3:1 against adjacent colors and a minimum perimeter or area equivalent to a 2px solid outline.
4. WHILE the mobile menu is closed, THE Header hamburger menu button SHALL include aria-label="Abrir menú de navegación" and aria-expanded="false".
5. WHILE the mobile menu is open, THE Header hamburger menu button SHALL include aria-label="Cerrar menú de navegación" and aria-expanded="true".
6. WHILE the mobile menu is open, THE Header SHALL constrain keyboard focus to the menu container and the close button, preventing Tab from moving focus to elements outside the menu.
7. WHEN the visitor presses the Escape key while the mobile menu is open, THE Header SHALL close the menu and return keyboard focus to the hamburger menu button.
8. WHEN the mobile menu is closed by any method (Escape key, close button, or Navigation_Link selection), THE Header SHALL return keyboard focus to the hamburger menu button.

