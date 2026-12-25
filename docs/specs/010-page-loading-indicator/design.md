# Design Document

## Overview

This feature adds a site-wide loading indicator that gives visual feedback during route navigation. It renders a single, global, centered spinner overlay whenever any `<Link>` navigation is in progress, and it keeps the Next.js App Router native `loading.tsx` convention (Requirement 5.3) as the streaming/slow-network fallback for routes that suspend.

The global overlay is driven by `useLinkStatus()` reported up into a shared React context, so it fires for **all** `<Link>` navigation — including transitions between statically generated, fully prefetched blog routes (blog listing → post, and post → post) that never suspend and therefore never show `loading.tsx`.

### Why the previous approach failed (corrected record)

The first implementation mounted a single `NavigationIndicator` in `[lang]/layout.tsx` and read `useLinkStatus()` from there. Behavior verified against the Next.js 16 docs shipped in `node_modules/next/dist/docs/` shows why that can never work:

- `01-app/03-api-reference/04-functions/use-link-status.md` states plainly that `useLinkStatus` **must be used within a descendant component of a `Link` component**, and it returns the pending state of the **nearest enclosing `<Link>`**. The documented usage places the indicator *inside* each `<Link>` (e.g. `<Link href=…><span className="label">…</span> <LoadingIndicator /></Link>`).
- The old `NavigationIndicator` sat in the layout, outside any `<Link>`. Per the same reference, `useLinkStatus` used outside a `Link` descendant simply reports `{ pending: false }`. So its `pending` was **always false** and the global overlay **never rendered**.
- What a user actually saw "working" on Home / Blog / Uses header navigation was the **native `loading.tsx` Suspense fallback**, not the `NavigationIndicator`. For statically generated, fully prefetched routes that do not suspend — navigating from the blog listing to a post, and between posts — **nothing suspended and no Link-descendant indicator existed, so there was no feedback at all**.

This is Next.js 16: `useLinkStatus` is **per-`Link`**, not a global router signal. `loading.tsx` alone is intentionally *not* sufficient for the "always visible" requirement, because the v16 prefetch model (`01-app/01-getting-started/04-linking-and-navigating.md`: "Static Route — the full route is prefetched") makes static-route transitions instant, so the fallback never appears.

### The fix: per-`Link` status aggregated into one global overlay

To satisfy both the documented constraint (the hook must live inside a `<Link>`) and the product requirement (a single, centered global spinner that covers every navigation), the design aggregates per-link pending state into a shared context:

1. `NavigationContext` (`'use client'`) exposes a global `pending` boolean plus register/unregister handles backed by a counter of currently-pending links.
2. `AppLink` wraps `next/link`'s `<Link>` and renders a tiny, invisible `useLinkStatus()` probe **inside** the Link (the documented-correct location). The probe reports that link's `pending` into `NavigationContext` by incrementing/decrementing the active-pending counter.
3. A single global overlay (the shared `Spinner`, with the `.debounced` behavior) is rendered **once** in the layout and reads `NavigationContext`. It shows whenever the counter is greater than zero — i.e. whenever at least one `AppLink` is pending.
4. The app's navigation `<Link>` usages are replaced with `AppLink` so the indicator fires everywhere, including static prefetched blog routes.

`loading.tsx` is retained unchanged as the native streaming fallback (still valid for slow networks, cold prefetch, and any future dynamic segment). Both mechanisms render the same `Spinner` presentation, so the user always sees one consistent indicator.

> Known limitation: links embedded in markdown-rendered HTML via `dangerouslySetInnerHTML` (inside blog post bodies) are plain `<a>` elements, not `<Link>`/`AppLink`. They cannot participate in `useLinkStatus`, so they trigger full-document navigations and rely on the browser's native loading affordance (and `loading.tsx` on the destination). This is called out in Error Handling and Testing Strategy.

## Architecture

### Segment tree placement

```
src/app/[lang]/
├── layout.tsx            (existing — wraps tree in NavigationProvider; renders global overlay + Header/children/Footer)
├── loading.tsx           (existing — native Loading_UI_File; streaming/slow-network fallback)
├── page.tsx              (home)
├── blog/
│   ├── page.tsx          (blog listing — post links + tag links → AppLink)
│   ├── [slug]/page.tsx   (statically generated via generateStaticParams — breadcrumb + tag links → AppLink)
│   └── tag/[tag]/page.tsx (tag listing — links → AppLink)
├── uses/
├── not-found.tsx         (links → AppLink)
└── components/
    ├── Spinner.tsx        (existing — shared presentation component)
    ├── Spinner.module.css (existing — centered overlay + animation + .debounced)
    ├── AppLink.tsx        (NEW — 'use client'; wraps next/link, reports pending into context)
    ├── NavigationOverlay.tsx (NEW — 'use client'; reads context, renders global Spinner)
    ├── Header.tsx         (Link → AppLink)
    └── Footer.tsx         (Link → AppLink)
    └── ../context/
        └── NavigationContext.tsx (NEW — 'use client'; global pending state + register API)
```

### How a navigation produces global feedback

```
User clicks an <AppLink> anywhere (header, footer, blog list, breadcrumb, tag, 404)
        │
        ▼
AppLink renders a <Link> containing a tiny useLinkStatus() probe (inside the Link — documented-correct)
        │
        ├── probe.pending → true  ──► increment NavigationContext counter
        │                                   │
        │                                   ▼
        │                           counter > 0  →  NavigationOverlay renders the global Spinner (debounced)
        │
        └── probe.pending → false ──► decrement counter
                                            │
                                            ▼
                                   counter === 0 → overlay renders nothing
```

This works regardless of route kind:

- **Static, fully prefetched route** (blog listing → post, post → post): `loading.tsx` never suspends, but the `AppLink` probe still flips `pending` during the client transition, so the global overlay appears (debounced away for truly instant transitions). This is the gap the old design left open.
- **Cold prefetch / slow network / streaming**: the segment suspends and `loading.tsx` renders the same `Spinner`; the `AppLink` probe may also fire. Both paths show one consistent indicator.

Per `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md`, `loading.tsx` at `src/app/[lang]/` sits inside the existing `[lang]/layout.tsx` and wraps home, blog listing, posts, uses, and `not-found.tsx` of that segment in a `<Suspense>` boundary, covering both `es` (no prefix) and `en` (`/en`) through the single `[lang]` segment (Requirement 2.4). The layout's `getDictionary(lang)` is a cached dynamic `import()` of a static JSON dictionary (no `cookies()`/`headers()`/network fetch), so it does not introduce a runtime-data block that would stall navigation.

## Components and Interfaces

### 1. `Spinner` — shared presentation component (Server Component)

Unchanged. The single source of truth for how the indicator looks and what it announces. Used by both `loading.tsx` and the global `NavigationOverlay`. Pure markup + CSS.

```tsx
// src/app/[lang]/components/Spinner.tsx
import styles from './Spinner.module.css'

interface SpinnerProps {
  label?: string      // accessible text alternative; defaults to a locale-neutral string
  debounced?: boolean // apply reveal delay so instant navigations do not flash
}

export default function Spinner({ label = 'Loading…', debounced = false }: SpinnerProps) {
  const overlayClassName = debounced ? `${styles.overlay} ${styles.debounced}` : styles.overlay
  return (
    <div className={overlayClassName} role="status" aria-live="polite" aria-busy="true">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.srOnly}>{label}</span>
    </div>
  )
}
```

- `role="status"` + `aria-live="polite"` expose the loading status to assistive technology (Requirement 4.1).
- `aria-busy="true"` reinforces the in-progress state.
- The visual spinner carries `aria-hidden="true"` (decorative); the text alternative lives in an `sr-only` span (Requirement 4.2).
- `label` defaults to a locale-neutral string; callers pass a translated string where the locale is known.

### 2. `NavigationContext` — global pending state (Client Component)

A `'use client'` React context exposing a global `pending` boolean and a register API. Pending links are tracked with a counter so multiple concurrent/quick-succession links aggregate to a single overlay (and the overlay stays visible until the last pending link resolves).

```tsx
// src/app/[lang]/context/NavigationContext.tsx
'use client'

import { createContext, useContext, useState, useCallback, useRef } from 'react'

type NavigationContextValue = {
  /** True when at least one AppLink is currently pending. */
  pending: boolean
  /** Report a transition into the pending state for one link. */
  startPending: () => void
  /** Report a transition out of the pending state for one link. */
  endPending: () => void
}

const NavigationContext = createContext<NavigationContextValue | null>(null)

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useNavigation must be used within NavigationProvider')
  return ctx
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState(false)
  const countRef = useRef(0)

  const startPending = useCallback(() => {
    countRef.current += 1
    if (countRef.current > 0) setPending(true)
  }, [])

  const endPending = useCallback(() => {
    countRef.current = Math.max(0, countRef.current - 1)
    if (countRef.current === 0) setPending(false)
  }, [])

  return (
    <NavigationContext.Provider value={{ pending, startPending, endPending }}>
      {children}
    </NavigationContext.Provider>
  )
}
```

- The counter (`countRef`) is the ref-counter of active pending links. `pending` is `true` iff the counter is greater than zero, so the overlay is visible exactly when at least one link navigation is pending.
- `endPending` clamps at zero so an unmatched end (e.g. unmount race) can never drive the counter negative and wedge `pending` stuck.

### 3. `AppLink` — Link wrapper that reports pending (Client Component)

Wraps `next/link`'s `<Link>` and places a tiny `useLinkStatus()` probe **inside** the Link (the only documented-correct location). The probe renders nothing visible; it only mirrors this link's `pending` into `NavigationContext` via an effect.

```tsx
// src/app/[lang]/components/AppLink.tsx
'use client'

import Link from 'next/link'
import { useLinkStatus } from 'next/link'
import { useEffect } from 'react'
import type { ComponentProps } from 'react'
import { useNavigation } from '../context/NavigationContext'

/** Invisible probe; must be a descendant of <Link> for useLinkStatus to work. */
function PendingProbe() {
  const { pending } = useLinkStatus()
  const { startPending, endPending } = useNavigation()

  useEffect(() => {
    if (!pending) return
    startPending()
    return () => endPending()
  }, [pending, startPending, endPending])

  return null
}

type AppLinkProps = ComponentProps<typeof Link>

export default function AppLink({ children, ...props }: AppLinkProps) {
  return (
    <Link {...props}>
      {children}
      <PendingProbe />
    </Link>
  )
}
```

- `PendingProbe` is a descendant of `<Link>`, satisfying the documented requirement that `useLinkStatus` run inside a `Link`.
- While this link is `pending`, the effect holds one count in the shared counter; when `pending` clears or the probe unmounts, the cleanup releases it. This is the ref-counter mechanism that lets many links share a single global overlay.
- `AppLink` is prop-compatible with `<Link>` (`ComponentProps<typeof Link>`), so migrating a usage is a drop-in rename plus import change — `href`, `className`, `prefetch`, event handlers, etc. all pass through.

### 4. `NavigationOverlay` — the single global overlay (Client Component)

Rendered **once** in the layout. Reads `NavigationContext.pending` and renders the shared `Spinner` (debounced) whenever any link is pending; otherwise nothing.

```tsx
// src/app/[lang]/components/NavigationOverlay.tsx
'use client'

import Spinner from './Spinner'
import { useNavigation } from '../context/NavigationContext'
import { useLocale } from '../context/LocaleContext'

export default function NavigationOverlay() {
  const { pending } = useNavigation()
  const { dictionary } = useLocale()

  if (!pending) return null
  return <Spinner label={dictionary.loading?.label ?? 'Loading…'} debounced />
}
```

- Returns `null` when no navigation is pending; renders the shared `Spinner` while any `AppLink` is pending (Requirement 5.2, the always-visible guarantee including static routes).
- Reads the localized label from the existing `LocaleContext`; falls back to the neutral default when the dictionary key is absent.
- `debounced` keeps the overlay from flashing on genuinely instant transitions (CSS reveal delay).

### 5. `loading.tsx` — native Loading_UI_File (Server Component)

Unchanged. Default-exports a component rendering the shared `Spinner` as the Suspense fallback for the `[lang]` segment (Requirements 5.1, 5.3). Still valid for streaming/slow-network cases.

```tsx
// src/app/[lang]/loading.tsx
import Spinner from './components/Spinner'

export default function Loading() {
  return <Spinner />
}
```

### Wiring into the existing layout

`NavigationProvider` wraps the tree (inside `LocaleProvider` so `NavigationOverlay` can read the locale), and `NavigationOverlay` replaces the old `NavigationIndicator`:

```tsx
<LocaleProvider initialLocale={lang} initialDictionary={dict}>
  <NavigationProvider>
    <LocaleAnnouncer />
    <NavigationOverlay />
    <Header />
    {children}
    <Footer />
  </NavigationProvider>
</LocaleProvider>
```

The old `NavigationIndicator` is removed. All navigation `<Link>` usages are migrated to `AppLink` so the probes report into the context. Inventory of `next/link` `<Link>` usages to migrate:

- `src/app/[lang]/components/Header.tsx`
- `src/app/[lang]/components/Footer.tsx`
- `src/app/[lang]/blog/page.tsx` (post links + tag links)
- `src/app/[lang]/blog/[slug]/page.tsx` (breadcrumb Home/Blog links + tag links)
- `src/app/[lang]/blog/tag/[tag]/page.tsx`
- `src/app/[lang]/not-found.tsx`

Links inside markdown-rendered HTML (`dangerouslySetInnerHTML`) remain plain `<a>` and are out of scope for `AppLink` (known limitation; they cause full navigations / native loading).

## Data Models

Presentational feature; no persisted data model. Typed surfaces:

```ts
interface SpinnerProps {
  label?: string
  debounced?: boolean
}

type NavigationContextValue = {
  pending: boolean
  startPending: () => void
  endPending: () => void
}

type AppLinkProps = ComponentProps<typeof Link>  // prop-compatible with next/link <Link>
```

Optional localized label (non-breaking; `deepMerge` fallback in `dictionaries.ts` tolerates missing keys):

```jsonc
// src/dictionaries/es.json, en.json (optional)
{ "loading": { "label": "Cargando…" } }   // en.json: "Loading…"
```

## Styling Approach

Unchanged. Co-located CSS Module (`Spinner.module.css`) with Tailwind v4 where convenient, mirroring the project's conventions (`*.module.css` next to each component; `prefers-reduced-motion` handling as in `NotFound.module.css`). Key rules:

```css
/* src/app/[lang]/components/Spinner.module.css */
.overlay {
  position: absolute;   /* overlays the content area, not Header/Footer chrome — Req 3.1 */
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;            /* centered within content area — Req 3.1 */
  gap: 1rem;
  min-height: 60dvh;
  background: rgba(2, 4, 20, 0.6);    /* visually distinct from prior content — Req 3.2 */
  backdrop-filter: blur(2px);
  z-index: 50;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid rgba(230, 237, 243, 0.25);
  border-top-color: #e6edf3;
  border-radius: 50%;
  animation: spin 0.8s linear infinite; /* spinner animation, not a progress bar — Req 3.3 */
}

@keyframes spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .spinner { animation: none; opacity: 0.9; }
}

.srOnly {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}

/* Debounce for the global overlay: hidden on instant navigations, revealed after a short delay */
.debounced { opacity: 0; animation: reveal 0s linear 120ms forwards; }
@keyframes reveal { to { opacity: 1; } }
```

Notes:
- `position: absolute; inset: 0` keeps the spinner over the content area rather than the fixed Header/Footer (Requirement 3.1). The content wrapper/`main` establishes the positioning context (`position: relative` if needed).
- Translucent, blurred backdrop makes the indicator visually distinct from prior content (Requirement 3.2).
- A rotating border spinner (not a top progress bar) satisfies Requirement 3.3.

## Error Handling

- The context, overlay, and probe have no data dependencies and cannot fail at runtime.
- The pending counter clamps at zero (`Math.max(0, …)`), so an unmatched `endPending` (e.g. an unmount/transition race) cannot wedge the overlay permanently visible.
- `useLinkStatus` outside a navigation reports `pending: false`; the probe registers nothing and the overlay renders nothing. No defensive code beyond the `if (!pending) return null` guard is required.
- `loading.tsx` is purely a Suspense fallback. Route-level *errors* remain the responsibility of `error.tsx` / `not-found.tsx`; per the Next.js docs, `loading.tsx` wraps `not-found.tsx` but not `error.tsx` in the same segment, so error states are unaffected.
- Missing dictionary key → neutral default label (no throw).
- **Known limitation**: plain `<a>` links inside markdown-rendered post bodies (`dangerouslySetInnerHTML`) are not `AppLink`, so they do not report into `NavigationContext` and the global overlay does not fire for them. They produce full-document navigations with the browser's native loading affordance; the destination still gets `loading.tsx`. This is documented, not handled in code.

## Testing Strategy

This feature is mostly presentational/framework-driven, so property-based testing applies narrowly:

- **Property tests (fast-check + Vitest, ≥100 iterations)** for (a) the `Spinner` accessibility contract and (b) the `NavigationContext` counter aggregation — the only genuinely input-varying, pure-code behavior.
- **Example/unit tests (Vitest)** for structural rendering: overlay present when `pending`, absent otherwise; spinner element present, not a progress bar; `AppLink` passes props through to `<Link>` and renders the probe; `loading.tsx` default-exports a component.
- **Integration / manual verification** for trigger behavior, because *when* a transition is pending is owned by the Next.js router/Suspense runtime — not suitable for PBT.

### Verifying trigger behavior (manual, highest-risk)

Run the app (developer executes these in their own terminal; do not run `next dev`/`next build` as long-running agent processes):

1. `next dev`. Use Next.js Devtools / `devIndicators` to confirm home, blog listing, a `blog/[slug]` post, and uses report **static**.
2. On a fast connection, click an `AppLink` from the **blog listing to a post**, and then from **one post to another post**. Confirm the global overlay spinner appears briefly — this is the exact path the old design left with no feedback (static, fully prefetched, no suspense).
3. Click Header / Footer `AppLink`s to Home / Blog / Uses; confirm the same single global overlay appears.
4. Throttle to "Slow 3G" and navigate again; confirm feedback still appears (overlay and/or `loading.tsx`).
5. Confirm the overlay appears for both `es` (`/…`) and `en` (`/en/…`) routes (Requirement 2.4).
6. Confirm Header/Footer remain mounted and interactive during the transition.
7. Confirm a plain `<a>` inside a rendered markdown post body triggers a full navigation (known limitation), not the overlay.
8. `next build` to confirm routes remain statically generated and no `loading.tsx`/layout caveat regresses navigation.

### Property test configuration

- Minimum 100 iterations per property test.
- Each property test references its design property via tag: **Feature: page-loading-indicator, Property {number}: {property_text}**.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: The loading indicator always exposes an accessible live status and a non-empty text alternative

*For any* label string passed to the `Spinner` component (including the default when none is provided), the rendered output SHALL contain an element with an accessible status role exposed as a polite live region, AND a non-empty text alternative that reflects the provided label (or the neutral default when none is given).

**Validates: Requirements 4.1, 4.2**

### Property 2: The global overlay is visible exactly when at least one link navigation is pending

*For any* sequence of per-link pending start/end events reported into `NavigationContext` (links entering and leaving the pending state in any interleaving), the global overlay (`NavigationOverlay`) SHALL render the spinner when and only when at least one link is currently pending — equivalently, exactly when the active-pending counter is greater than zero — and SHALL render nothing when no link is pending.

**Validates: Requirements 1.1, 1.3, 2.1, 2.2, 2.3, 5.2**
