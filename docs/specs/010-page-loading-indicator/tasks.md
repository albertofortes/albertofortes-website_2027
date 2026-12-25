# Implementation Plan: Page Loading Indicator

## Overview

Deliver a single, global, centered loading overlay that fires for **every** in-app `<Link>` navigation — including transitions between statically generated, fully prefetched blog routes (blog listing → post, post → post) that never suspend and so never show `loading.tsx`.

The shared presentation (`Spinner`), its CSS, the native `loading.tsx` fallback, and the localized dictionary label are already implemented on disk and are reused as-is (marked `[x]` below). The new work corrects the broken "indicator in the layout outside any `<Link>`" approach: `useLinkStatus()` is per-`Link`, so it must run inside a `<Link>`. The fix is a per-link `useLinkStatus()` probe that reports into a shared `NavigationContext` ref-counter, with one global `NavigationOverlay` rendering the shared `Spinner` whenever the counter is greater than zero. The old `NavigationIndicator` is removed and all navigation `<Link>` usages are migrated to `AppLink`. Tests are layered close to each step: the existing Spinner accessibility property (Property 1), a new context-aggregation property (Property 2), and unit tests for `AppLink`/`NavigationOverlay`. Trigger timing on static routes is verified manually (framework/runtime-owned).

## Tasks

- [x] 1. Shared Spinner presentation component and styles (already implemented, reused as-is)
  - [x] 1.1 `src/app/[lang]/components/Spinner.module.css`
    - `.overlay` (absolute, `inset: 0`, flex column, centered, min-height, translucent blurred backdrop, `z-index`), `.spinner` + `@keyframes spin`, `prefers-reduced-motion`, `.srOnly`, `.debounced` + `@keyframes reveal`
    - _Requirements: 3.1, 3.2, 3.3_
  - [x] 1.2 `src/app/[lang]/components/Spinner.tsx`
    - Default-export Server Component with `SpinnerProps { label?: string; debounced?: boolean }`, neutral default label, `role="status"`, `aria-live="polite"`, `aria-busy="true"`, decorative `aria-hidden` visual span, `.srOnly` text alternative
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2_
  - [ ]* 1.3 Write property test for the Spinner accessibility contract
    - **Property 1: The loading indicator always exposes an accessible live status and a non-empty text alternative**
    - **Validates: Requirements 4.1, 4.2**
    - fast-check (≥100 iterations) over arbitrary label strings and the no-label/default case; assert a polite live status role is present and the text alternative is non-empty and reflects the provided label or the neutral default
  - [ ]* 1.4 Write unit tests for Spinner structural rendering
    - Assert the overlay container and a spinning visual element are present (a spinner, not a top progress bar), the visual element is `aria-hidden`, and the label lives in the sr-only span
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 2. Native loading.tsx Loading_UI_File (already implemented, retained as streaming fallback)
  - [x] 2.1 `src/app/[lang]/loading.tsx`
    - Default-export a component rendering the shared `Spinner`, placing the native Suspense fallback at the localized segment root (covers home, blog listing, posts, uses, both locales)
    - _Requirements: 2.4, 5.1, 5.3_
  - [ ]* 2.2 Write unit test for loading.tsx
    - Assert the module default-exports a component and rendering it produces the shared Spinner markup
    - _Requirements: 5.1, 5.3_

- [x] 3. Optional localized loading label (already implemented, reused as-is)
  - [x] 3.1 `loading.label` key in locale dictionaries
    - `{ "loading": { "label": "Cargando…" } }` in `es.json`, `{ "loading": { "label": "Loading…" } }` in `en.json`; existing `deepMerge` fallback tolerates the key being absent (non-breaking)
    - _Requirements: 4.2_

- [x] 4. Create the global NavigationContext (ref-counted pending state)
  - [x] 4.1 Create `src/app/[lang]/context/NavigationContext.tsx`
    - `'use client'` module exposing `NavigationContextValue { pending: boolean; startPending(): void; endPending(): void }`
    - Back `pending` with a clamped ref-counter (`countRef`): `startPending` increments and sets `pending` true when the counter is greater than zero; `endPending` decrements with `Math.max(0, …)` and sets `pending` false only when the counter returns to zero
    - Export `NavigationProvider` (holds `useState`/`useRef`, memoizes `startPending`/`endPending` with `useCallback`) and a `useNavigation` hook that throws when used outside the provider
    - _Requirements: 5.1, 5.4_
  - [ ]* 4.2 Write property test for NavigationContext counter aggregation / overlay visibility
    - **Property 2: The global overlay is visible exactly when at least one link navigation is pending**
    - **Validates: Requirements 1.1, 1.3, 2.1, 2.2, 2.3, 5.2**
    - fast-check (≥100 iterations) over arbitrary interleavings of per-link start/end events (including unmatched ends); drive `startPending`/`endPending` and assert `pending` is true iff the net active count is greater than zero, that the clamp prevents a negative counter, and that `NavigationOverlay` renders the Spinner exactly when `pending` is true

- [x] 5. Create AppLink (per-link useLinkStatus probe reporting into the context)
  - [x] 5.1 Create `src/app/[lang]/components/AppLink.tsx`
    - `'use client'` component wrapping `next/link`'s `<Link>`; `AppLinkProps = ComponentProps<typeof Link>` so it is a drop-in, prop-compatible replacement (`href`, `className`, `prefetch`, handlers all pass through)
    - Render `children` plus an invisible `PendingProbe` child **inside** the `<Link>` (the documented-correct location for `useLinkStatus`)
    - `PendingProbe` reads `useLinkStatus().pending` and `useNavigation()`; an effect calls `startPending()` when `pending` becomes true and returns a cleanup that calls `endPending()` (on clear or unmount); it renders `null`
    - _Requirements: 1.1, 1.4, 5.2, 5.3_
  - [ ]* 5.2 Write unit test for AppLink
    - Assert `AppLink` forwards props to the underlying `<Link>` (e.g. `href`, `className`) and renders the invisible probe as a descendant; assert the probe produces no visible output
    - _Requirements: 5.3_

- [x] 6. Create the single global NavigationOverlay
  - [x] 6.1 Create `src/app/[lang]/components/NavigationOverlay.tsx`
    - `'use client'` component reading `useNavigation().pending` and the localized label via `useLocale()`
    - Return `null` when not pending; render the shared `Spinner` with `debounced` and the localized label (`dictionary.loading?.label ?? 'Loading…'`) when pending
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 2.4, 5.1, 5.4_
  - [ ]* 6.2 Write unit test for NavigationOverlay
    - Assert the overlay renders the shared `Spinner` when `useNavigation().pending` is true and renders nothing when false; assert the localized label is passed through with the neutral fallback when the key is absent
    - _Requirements: 1.1, 5.4_

- [x] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Wire the provider and overlay into the layout; remove the old indicator
  - [x] 8.1 Update `src/app/[lang]/layout.tsx`
    - Wrap the tree in `NavigationProvider` **inside** `LocaleProvider` (so `NavigationOverlay` can read the locale), alongside the existing `LocaleAnnouncer`
    - Replace the old `<NavigationIndicator />` with a single `<NavigationOverlay />`; leave `Header`/`children`/`Footer` in place
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 2.4, 5.1_
  - [x] 8.2 Remove `src/app/[lang]/components/NavigationIndicator.tsx`
    - Delete the superseded component and any lingering import; it is replaced by `AppLink` + `NavigationOverlay`
    - _Requirements: 5.1_

- [x] 9. Migrate navigation Link usages to AppLink
  - [x] 9.1 Migrate `src/app/[lang]/components/Header.tsx` to `AppLink`
    - Replace `next/link` `<Link>` nav usages with `AppLink`
    - _Requirements: 5.3_
  - [x] 9.2 Migrate `src/app/[lang]/components/Footer.tsx` to `AppLink`
    - Replace `next/link` `<Link>` nav usages with `AppLink`
    - _Requirements: 5.3_
  - [x] 9.3 Migrate `src/app/[lang]/blog/page.tsx` to `AppLink`
    - Replace post links and tag links with `AppLink`
    - _Requirements: 1.4, 5.3_
  - [x] 9.4 Migrate `src/app/[lang]/blog/[slug]/page.tsx` to `AppLink`
    - Replace breadcrumb Home/Blog links and tag links with `AppLink` (do NOT touch `<a>` links inside the markdown `dangerouslySetInnerHTML` body — out of scope)
    - _Requirements: 1.3, 1.4, 5.3_
  - [x] 9.5 Migrate `src/app/[lang]/blog/tag/[tag]/page.tsx` to `AppLink`
    - Replace `next/link` `<Link>` usages with `AppLink`
    - _Requirements: 5.3_
  - [x] 9.6 Migrate `src/app/[lang]/not-found.tsx` to `AppLink`
    - Replace `next/link` `<Link>` usages with `AppLink`
    - _Requirements: 5.3_

- [x] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Manual Verification (developer-run, not automated)

These confirm *when* a transition is pending, which is owned by the Next.js router/Suspense runtime and is not suitable for unit/property tests. Run these yourself in a terminal — do not run `next dev`/`next build` as long-running agent processes.

1. `next dev`: confirm home, blog listing, a `blog/[slug]` post, and uses report **static** via the Next.js devtools / `devIndicators`.
2. On a fast connection, click an `AppLink` from the **blog listing to a post**, then from **one post to another post**. Confirm the single global overlay spinner appears briefly — these are the exact paths the old design left with no feedback (static, fully prefetched, no suspense). (Requirements 1.4, 5.2)
3. Click Header / Footer `AppLink`s to Home / Blog / Uses; confirm the same single global overlay appears. (Requirements 2.1, 2.2, 2.3, 5.3)
4. Throttle to "Slow 3G" and navigate again; confirm feedback still appears via the overlay and/or `loading.tsx`. (Requirements 1.1, 1.3, 5.5)
5. Confirm the overlay appears for both `es` (`/…`) and `en` (`/en/…`) routes. (Requirement 2.4)
6. Confirm Header/Footer stay mounted and interactive during the transition (shared layout stays live). (Requirement 3.1)
7. Confirm a plain `<a>` inside a rendered markdown post body triggers a full-document navigation (known limitation), not the overlay. (Documented limitation)
8. `next build`: confirm routes remain statically generated and no `loading.tsx`/layout caveat regresses navigation. (Requirement 5.2)

## Notes

- Tasks marked with `*` are optional (tests) and can be skipped for a faster MVP.
- Tasks 1–3 are already implemented on disk and are marked `[x]`; do not re-create them. The Spinner, its CSS, `loading.tsx`, and the dictionary label are reused as-is.
- Each task references specific requirements for traceability.
- Property tests validate the two universal correctness properties from the design; unit tests validate structural rendering and prop pass-through.
- `useLinkStatus` is per-`Link` in Next.js 16, so the probe MUST live inside a `<Link>` (`AppLink`); a single `NavigationOverlay` aggregates all probes via `NavigationContext` so there is exactly one global indicator.
- Known limitation: `<a>` links inside markdown-rendered post bodies (`dangerouslySetInnerHTML`) are not `AppLink` and do not drive the overlay; they fall back to the browser's native loading affordance and `loading.tsx` on the destination.
- Trigger timing for statically generated routes is verified manually because it is framework/runtime-owned.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["4.1"] },
    { "id": 1, "tasks": ["5.1", "6.1"] },
    { "id": 2, "tasks": ["4.2", "5.2", "6.2", "8.1", "8.2"] },
    { "id": 3, "tasks": ["9.1", "9.2", "9.3", "9.4", "9.5", "9.6"] }
  ]
}
```
