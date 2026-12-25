# Implementation Plan: Switch Language Without Reloading

## Overview

Transform the existing language switcher from a full-page navigation (`<Link>`) to a client-side locale swap using React Context. This preserves scroll position, avoids visible page reloads, and updates URL/cookie/lang attribute silently via the History API. The server-side rendering path remains intact for SEO and initial page loads.

## Tasks

- [x] 1. Create client-side dictionary loader and LocaleContext
  - [x] 1.1 Create `src/app/[lang]/dictionaries-client.ts`
    - Create a client-safe dictionary loader (no `import 'server-only'`)
    - Use dynamic `import()` for code-splitting dictionaries
    - Implement in-memory `Map` cache so switching back is instant
    - Export `loadDictionaryClient(locale: string): Promise<Dictionary>`
    - Throw error for unsupported locales
    - _Requirements: 1.4_

  - [x] 1.2 Create `src/app/[lang]/context/LocaleContext.tsx`
    - Create `LocaleProvider` component with `useState` for locale and dictionary
    - Implement `switchLocale(targetLocale)` function using `useTransition`
    - Inside `switchLocale`: load dictionary via `loadDictionaryClient`, update state, call `history.replaceState` for URL, set `document.documentElement.lang`, set `AFS_LOCALE` cookie
    - Export `useLocale()` hook that throws if used outside provider
    - Expose `isPending` boolean from `useTransition` for loading state
    - _Requirements: 1.3, 1.4_

- [x] 2. Integrate LocaleProvider into layout and update page component
  - [x] 2.1 Update `src/app/[lang]/layout.tsx` to wrap children with `LocaleProvider`
    - Import `LocaleProvider` from context module
    - Pass `initialLocale={lang}` and `initialDictionary={dict}` as props
    - Wrap `<LocaleAnnouncer>`, `<Header>`, and `{children}` inside `<LocaleProvider>`
    - Remove translation/locale props from `<Header>` and `<LocaleAnnouncer>` (they will read from context)
    - _Requirements: 1.3, 1.4_

  - [x] 2.2 Update `src/app/[lang]/page.tsx` to remove translation props from child components
    - Remove `getDictionary` call from page (layout already provides it via context)
    - Render `<Hero />`, `<AboutMe />`, `<Clients />`, `<Footer />` without translation props
    - _Requirements: 1.3, 1.4_

- [x] 3. Update components to consume translations from LocaleContext
  - [x] 3.1 Update `Header.tsx` to use `useLocale()` instead of props
    - Replace `Props` type and prop destructuring with `useLocale()` hook
    - Read `locale` and `dictionary.header` from context
    - Derive nav links from context locale
    - Remove `lang` and `translations` props
    - _Requirements: 1.3, 1.4_

  - [x] 3.2 Update `LanguageSwitcher.tsx` to use context-based switching
    - Replace `<Link>` with `<a>` element that has `onClick` handler
    - On click: `e.preventDefault()` then call `switchLocale(targetLocale)` from context
    - Keep `href` attribute for right-click/open-in-new-tab and SEO
    - Derive `aria-label` from context locale (no longer needs props)
    - Remove `currentLocale` and `ariaLabel` props
    - _Requirements: 1.3, 1.4_

  - [x] 3.3 Update `Hero.tsx` to use `useLocale()` instead of props
    - Import `useLocale` hook, read `dictionary.hero` from context
    - Remove `translations` prop and `Props` type
    - Keep existing parallax scroll logic unchanged
    - _Requirements: 1.4_

  - [x] 3.4 Update `AboutMe.tsx` to use `useLocale()` instead of props
    - Add `'use client'` directive (currently a server component)
    - Import `useLocale` hook, read `dictionary.about` from context
    - Remove `translations` prop and `Props` type
    - _Requirements: 1.4_

  - [x] 3.5 Update `Clients.tsx` to use `useLocale()` instead of props
    - Add `'use client'` directive (currently a server component)
    - Import `useLocale` hook, read `dictionary.clients` from context
    - Remove `translations` prop and `Props` type
    - _Requirements: 1.4_

  - [x] 3.6 Update `Footer.tsx` to use `useLocale()` instead of props
    - Add `'use client'` directive (currently a server component)
    - Import `useLocale` hook, read `locale` and `dictionary.footer` from context
    - Derive cookie link href from context locale
    - Remove `lang` and `translations` props
    - _Requirements: 1.4_

- [x] 4. Update LocaleAnnouncer to be context-driven
  - [x] 4.1 Rewrite `LocaleAnnouncer.tsx` to detect locale changes from context
    - Import `useLocale` hook, read `locale` and `dictionary.localeAnnouncement`
    - Use `useRef` to track previous locale and detect changes
    - Only announce when locale actually changes (not on initial mount)
    - Remove `locale` and `message` props
    - _Requirements: 1.3_

- [x] 5. Checkpoint - Ensure all components compile and render
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Add dictionary `localeAnnouncement` key if missing
  - [x] 6.1 Verify and add `localeAnnouncement` key to both `es.json` and `en.json` dictionaries
    - Check if `localeAnnouncement` key exists in both dictionary files
    - If missing, add appropriate announcement strings (e.g., "Idioma cambiado a español" / "Language switched to English")
    - _Requirements: 1.3_

- [ ] 7. Property-based and unit tests
  - [ ]* 7.1 Write property test for URL generation correctness
    - **Property 5: URL generation correctness**
    - Use `fast-check` to generate arbitrary pathnames with locale prefixes
    - Assert that `switchLocale` URL computation produces `/{targetLocale}/{pathWithoutLocalePrefix}`
    - **Validates: Requirements 1.3**

  - [ ]* 7.2 Write property test for dictionary loading round-trip
    - **Property 4: Dictionary loading round-trip**
    - Use `fast-check` to pick random keys from source JSON
    - Assert `loadDictionaryClient(locale)` returns matching values for those keys
    - **Validates: Requirements 1.4**

  - [ ]* 7.3 Write unit tests for `loadDictionaryClient`
    - Test that `loadDictionaryClient('es')` returns object with expected top-level keys
    - Test that `loadDictionaryClient('fr')` throws for unsupported locale
    - Test that calling twice returns cached reference (same object identity)
    - _Requirements: 1.4_

  - [ ]* 7.4 Write unit tests for LanguageSwitcher behavior
    - Test that clicking the switcher calls `switchLocale` with target locale
    - Test that `href` attribute contains correct target locale path
    - Test that `hrefLang` attribute matches target locale
    - _Requirements: 1.3, 1.4_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design
- Unit tests validate specific examples and edge cases
- The server-side rendering path (`dictionaries.ts` with `import 'server-only'`) remains untouched for SEO/SSR
- All components become client components (`'use client'`) since they need to consume React Context
- The `Dictionary` type is re-exported from `dictionaries.ts` — `dictionaries-client.ts` imports the type only

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "4.1"] },
    { "id": 3, "tasks": ["6.1"] },
    { "id": 4, "tasks": ["7.1", "7.2", "7.3", "7.4"] }
  ]
}
```
