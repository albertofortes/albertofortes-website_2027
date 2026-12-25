# Implementation Plan: Multi-Language Support

## Overview

Implement internationalization (i18n) for the portfolio website supporting Spanish ("es") and English ("en"). Uses Next.js 16 App Router `[lang]` dynamic segment pattern, `proxy.ts` for locale detection/redirects, JSON dictionaries loaded server-side, and client components receiving translations as props.

## Tasks

- [x] 1. Set up i18n infrastructure and translation files
  - [x] 1.1 Create translation dictionary JSON files
    - Create `src/dictionaries/es.json` with all Spanish strings extracted from existing components (Header, Hero, AboutMe, Clients, Footer) plus metadata for each page
    - Create `src/dictionaries/en.json` with identical key structure and English translations
    - Include keys for: metadata (home, blog, uses), header, hero, about, clients, footer, localeAnnouncement
    - Ensure page titles are max 60 characters and descriptions max 160 characters
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.3, 4.4_

  - [x] 1.2 Create the dictionaries module
    - Create `src/app/[lang]/dictionaries.ts` with `getDictionary()`, `hasLocale()`, `Locale` type, `locales` array, and `defaultLocale` constant
    - Import `server-only` to prevent client-side usage
    - Implement dynamic imports for each locale JSON file
    - _Requirements: 3.1, 3.8_

  - [ ]* 1.3 Write property test for translation file key symmetry
    - **Property 4: Translation file key symmetry**
    - **Validates: Requirements 3.1**
    - Load both JSON files and verify every key in `es.json` exists in `en.json` and vice versa using `fast-check` with recursive key traversal

  - [ ]* 1.4 Write property test for metadata length constraints
    - **Property 6: Metadata length constraints and localization**
    - **Validates: Requirements 4.3, 4.4**
    - For all pages and locales, assert title <= 60 chars and description <= 160 chars

- [x] 2. Implement locale routing with proxy and [lang] segment
  - [x] 2.1 Create `proxy.ts` for locale detection and redirects
    - Create `src/proxy.ts` with the `proxy()` function and `config.matcher`
    - Handle: valid locale prefix (set cookie, continue), no prefix with valid cookie (307 redirect), no prefix without cookie (rewrite to `/es`), invalid cookie (delete + redirect to `/es`)
    - Cookie: name `AFS_LOCALE`, maxAge 365 days, sameSite `lax`, httpOnly `false`, path `/`
    - Matcher must exclude static assets, `_next`, API routes, and common file extensions
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 2.2 Create the `[lang]` root layout
    - Create `src/app/[lang]/layout.tsx` with `generateStaticParams` for `es` and `en`
    - Accept `params` promise, validate locale with `hasLocale()`, call `notFound()` for invalid locales
    - Set `<html lang={lang}>` dynamically
    - Load dictionary and pass relevant sections to child components
    - Keep existing font variable setup
    - Import `../globals.css`
    - _Requirements: 1.1, 1.6, 2.6, 3.6, 4.1, 4.2, 7.1, 7.4, 7.5_

  - [x] 2.3 Implement `generateMetadata` with hreflang and canonical links
    - In `src/app/[lang]/layout.tsx`, implement `generateMetadata` that loads the dictionary for the active locale
    - Set title, description, keywords from translation file
    - Add `alternates.canonical` with absolute URL
    - Add `alternates.languages` with entries for `es`, `en`, and `x-default`
    - Base URL: `https://albertofortes.com`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 6.1, 6.2, 6.4_

  - [ ]* 2.4 Write property test for locale resolution from URL prefix
    - **Property 1: Locale resolution from URL prefix**
    - **Validates: Requirements 1.1, 1.3, 1.4, 1.5, 1.6, 1.7**
    - Generate arbitrary URL paths and validate the proxy resolves the locale correctly

  - [ ]* 2.5 Write property test for cookie-based locale persistence
    - **Property 8: Cookie-based locale persistence and redirect**
    - **Validates: Requirements 5.1, 5.2, 5.4**
    - Generate arbitrary cookie values and verify correct redirect/rewrite behavior

- [x] 3. Checkpoint - Verify routing infrastructure
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Migrate pages to [lang] segment
  - [x] 4.1 Create home page under `[lang]`
    - Create `src/app/[lang]/page.tsx` that loads the dictionary and passes translation sections to Hero, AboutMe, Clients, Footer as props
    - Remove the old `src/app/page.tsx` (or convert to redirect)
    - _Requirements: 1.7, 3.2, 3.3, 3.5_

  - [x] 4.2 Create blog page under `[lang]`
    - Create `src/app/[lang]/blog/page.tsx` with `generateMetadata` using blog-specific translations
    - _Requirements: 1.7, 3.2, 3.3, 4.3, 4.4_

  - [x] 4.3 Create uses page under `[lang]`
    - Move/recreate `src/app/[lang]/uses/page.tsx` with `generateMetadata` using uses-specific translations
    - _Requirements: 1.7, 3.2, 3.3, 4.3, 4.4_

  - [x] 4.4 Create not-found page under `[lang]`
    - Create `src/app/[lang]/not-found.tsx` to handle 404 for unsupported locale prefixes
    - _Requirements: 1.6_

- [x] 5. Update components to accept translation props
  - [x] 5.1 Update Header component with language switcher
    - Move to `src/app/[lang]/components/Header.tsx`
    - Accept `lang` and `translations` props instead of hardcoded strings
    - Build nav links with locale-aware paths
    - Render `LanguageSwitcher` next to the menu button
    - Use translated aria-labels and navigation label
    - _Requirements: 2.1, 2.4, 2.5, 3.2, 3.3, 3.4, 7.2_

  - [x] 5.2 Create LanguageSwitcher component
    - Create `src/app/[lang]/components/LanguageSwitcher.tsx` as a client component
    - Display alternate locale code (e.g., "EN" when active is "es")
    - Generate correct alternate path stripping/adding locale prefix
    - Include `aria-label` conveying purpose and current state
    - Focusable via keyboard, activatable via Enter/Space (Link is natively focusable)
    - Use `hrefLang` attribute on the link
    - Ensure visible at all viewport widths (320px to 2560px) without opening mobile menu
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 5.3 Write property test for language switcher URL generation
    - **Property 2: Language switcher URL generation**
    - **Validates: Requirements 2.2**
    - Generate arbitrary valid paths and locales, verify the switcher produces the correct alternate URL

  - [x] 5.4 Update Hero component to accept translation props
    - Move to `src/app/[lang]/components/Hero.tsx`
    - Accept `translations` prop with greeting, title, subtitle
    - Replace hardcoded Spanish text with translation values
    - _Requirements: 3.2, 3.3, 3.5_

  - [x] 5.5 Update AboutMe component to accept translation props
    - Move to `src/app/[lang]/components/AboutMe.tsx`
    - Accept `translations` prop with all about section strings
    - Replace hardcoded Spanish text with translation values
    - _Requirements: 3.2, 3.3, 3.4, 3.5_

  - [x] 5.6 Update Clients component to accept translation props
    - Move to `src/app/[lang]/components/Clients.tsx`
    - Accept `translations` prop with heading and logo alt prefix
    - Replace hardcoded heading and alt text pattern
    - _Requirements: 3.2, 3.3, 3.4_

  - [x] 5.7 Update Footer component to accept translation props
    - Move to `src/app/[lang]/components/Footer.tsx`
    - Accept `lang` and `translations` prop with footer text and cookies link text
    - Replace hardcoded Spanish text
    - _Requirements: 3.2, 3.3_

  - [x] 5.8 Create LocaleAnnouncer component
    - Create `src/app/[lang]/components/LocaleAnnouncer.tsx` as a client component
    - Render an `aria-live="polite"` region that announces the language change after navigation
    - Include in the root layout
    - Use `sr-only` CSS class for visual hiding
    - _Requirements: 7.3_

- [x] 6. Checkpoint - Verify component translations
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement SEO and sitemap
  - [x] 7.1 Create sitemap.ts with locale alternates
    - Create `src/app/sitemap.ts` generating entries for all pages in all locales
    - Each entry includes `alternates.languages` with `es` and `en` URLs
    - Use absolute URLs with `https://albertofortes.com` base
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 7.2 Write property test for sitemap locale completeness
    - **Property 9: Sitemap locale completeness**
    - **Validates: Requirements 6.3**
    - For every page, verify the sitemap contains entries for all supported locales with correct alternate links

  - [ ]* 7.3 Write property test for hreflang and canonical URL correctness
    - **Property 7: Hreflang and canonical URL correctness**
    - **Validates: Requirements 4.5, 4.6, 6.1, 6.2, 6.4**
    - For any page/locale combination, verify canonical is absolute, hreflang includes es/en/x-default with absolute URLs and self-referencing entry

- [x] 8. Implement translation fallback and update next.config.ts
  - [x] 8.1 Implement translation fallback mechanism
    - In `dictionaries.ts` or a utility, implement logic so that if a key is missing from the active locale dictionary, it falls back to the `es` locale value
    - Ensure no runtime errors when keys are missing
    - _Requirements: 3.8_

  - [ ]* 8.2 Write property test for translation fallback
    - **Property 5: Translation fallback to default locale**
    - **Validates: Requirements 3.8**
    - Remove arbitrary keys from one locale dictionary and verify fallback returns the `es` value

  - [x] 8.3 Update next.config.ts if needed
    - Add any necessary i18n-related configuration to `next.config.ts`
    - Ensure static generation works with `[lang]` params
    - _Requirements: 1.1, 1.2_

- [x] 9. Clean up and wire together
  - [x] 9.1 Remove old page files and ensure redirects
    - Remove or redirect old `src/app/page.tsx`, `src/app/uses/page.tsx` 
    - Ensure `src/app/layout.tsx` is replaced by or redirects to `src/app/[lang]/layout.tsx`
    - Move `globals.css` and `favicon.ico` to remain accessible
    - _Requirements: 1.3, 1.7_

  - [x] 9.2 Move CSS Module files to [lang]/components
    - Move all `.module.css` files alongside their new component locations under `src/app/[lang]/components/`
    - Verify imports still resolve correctly
    - _Requirements: 3.5_

  - [ ]* 9.3 Write property test for HTML lang attribute consistency
    - **Property 3: HTML lang attribute consistency**
    - **Validates: Requirements 2.6, 3.6, 4.1, 4.2, 7.1, 7.5**
    - For any supported locale, verify the rendered html element contains the correct lang attribute

- [x] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The design uses TypeScript throughout; all implementation uses TypeScript
- Components are moved to `src/app/[lang]/components/` to colocate with the locale segment
- The `proxy.ts` file lives at `src/proxy.ts` as per Next.js 16 convention (same level as `app/`)
- `fast-check` is the property-based testing library specified in the design

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1"] },
    { "id": 2, "tasks": ["1.3", "1.4", "2.2", "2.3"] },
    { "id": 3, "tasks": ["2.4", "2.5", "4.4"] },
    { "id": 4, "tasks": ["4.1", "4.2", "4.3", "5.1", "5.2", "5.4", "5.5", "5.6", "5.7", "5.8"] },
    { "id": 5, "tasks": ["5.3", "7.1", "8.1", "8.3"] },
    { "id": 6, "tasks": ["7.2", "7.3", "8.2", "9.1", "9.2"] },
    { "id": 7, "tasks": ["9.3"] }
  ]
}
```
