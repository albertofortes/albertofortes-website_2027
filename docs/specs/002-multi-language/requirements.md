# Requirements Document

## Introduction

This document defines the requirements for adding multi-language support (Spanish and English) to Alberto Fortes' personal portfolio website. The site is built with Next.js 16 App Router and currently serves all content in Spanish. The goal is to allow visitors to switch between Spanish and English while preserving SEO, accessibility, and the existing user experience.

## Glossary

- **Site**: The Alberto Fortes portfolio website built with Next.js App Router
- **Locale**: A language identifier representing a supported language (e.g., "es" for Spanish, "en" for English)
- **Default_Locale**: The Spanish locale ("es"), used when no locale is explicitly selected
- **Language_Switcher**: A UI control that allows the user to change the active locale
- **Translation_File**: A structured file (JSON) containing all translatable strings for a given locale
- **Router**: The Next.js App Router responsible for URL-based navigation and locale resolution
- **Metadata**: HTML meta tags including title, description, and keywords used for SEO

## Requirements

### Requirement 1: Locale-Based Routing

**User Story:** As a visitor, I want the URL to reflect the active language, so that I can bookmark or share a page in a specific language.

#### Acceptance Criteria

1. THE Router SHALL support exactly two locales: "es" (Spanish) and "en" (English), and SHALL resolve only paths prefixed with "/es" or "/en" as locale-qualified routes
2. THE Router SHALL use "es" as the Default_Locale
3. WHEN a visitor navigates to a path without a locale prefix (e.g., "/blog"), THE Router SHALL serve the page in the Default_Locale without redirecting, keeping the unprefixed URL in the browser address bar
4. WHEN a visitor navigates to a path with the "/en" prefix (e.g., "/en/blog"), THE Router SHALL serve the page in English and retain the "/en" prefix in the browser address bar
5. WHEN a visitor navigates to a path with the "/es" prefix (e.g., "/es/blog"), THE Router SHALL serve the page in Spanish and retain the "/es" prefix in the browser address bar
6. IF a visitor navigates to a path with an unsupported locale prefix (e.g., "/fr/blog"), THEN THE Router SHALL respond with a 404 Not Found status within 3 seconds
7. WHEN the Router serves a locale-qualified page, THE Router SHALL apply locale routing consistently to all site pages: Home (/), Blog (/blog), and Uses (/uses)

### Requirement 2: Language Switcher

**User Story:** As a visitor, I want a visible control to switch between Spanish and English, so that I can read the site in my preferred language.

#### Acceptance Criteria

1. THE Language_Switcher SHALL be rendered in the site header on every page, next to .menuButton remaining visible without opening the mobile menu at all viewport widths from 320px to 2560px
2. WHEN the visitor activates the Language_Switcher, THE Site SHALL navigate to the equivalent path in the alternate locale using a locale prefix URL strategy (e.g., `/en/uses` for English, `/uses` or `/es/uses` for Spanish), completing the navigation within 2 seconds
3. IF no equivalent page exists for the target locale, THEN THE Site SHALL navigate to the homepage of the target locale instead of displaying an error
4. THE Language_Switcher SHALL indicate the currently active locale by displaying the locale code (e.g., "ES" or "EN") with a distinct visual treatment differentiating it from the inactive locale option, such that a sighted user can identify which language is active without interacting with the control
5. THE Language_Switcher SHALL be focusable via keyboard Tab navigation, activatable via Enter or Space key, and include an aria-label that conveys both its purpose and the current state (e.g., "Switch language, current: Spanish")
6. WHEN the Site navigates to the alternate locale, THE Site SHALL update the html lang attribute to match the selected locale ("es" for Spanish, "en" for English)

### Requirement 3: Translated Content

**User Story:** As a visitor, I want all UI text to appear in my chosen language, so that I can fully understand the site content.

#### Acceptance Criteria

1. THE Site SHALL store all translatable strings in Translation_Files, one per supported locale ("es" and "en"), where each file contains an identical set of keys
2. WHEN the active locale is "es", THE Site SHALL render all UI text in Spanish
3. WHEN the active locale is "en", THE Site SHALL render all UI text in English
4. THE Translation_Files SHALL include strings for navigation labels, headings, body paragraphs, button labels, link title attributes, image alt text, aria-labels, and page metadata (title and description)
5. THE Site SHALL render the same page structure and layout regardless of the active locale
6. WHEN the active locale changes, THE Site SHALL set the HTML `lang` attribute on the root `<html>` element to the corresponding locale code ("es" or "en")
7. WHEN the visitor selects a locale via the language switcher, THE Site SHALL persist the choice and render all UI text in the selected language without a full page reload
8. IF a translation key is missing from the active locale's Translation_File, THEN THE Site SHALL fall back to the "es" locale string for that key and render the page without error

### Requirement 4: Localized Metadata

**User Story:** As the site owner, I want page metadata to match the active language, so that search engines correctly index each language version.

#### Acceptance Criteria

1. WHEN the active locale is "es", THE Site SHALL set the HTML lang attribute to "es"
2. WHEN the active locale is "en", THE Site SHALL set the HTML lang attribute to "en"
3. WHEN the active locale is "es", THE Site SHALL render the page title (maximum 60 characters), meta description (maximum 160 characters), and keywords in Spanish
4. WHEN the active locale is "en", THE Site SHALL render the page title (maximum 60 characters), meta description (maximum 160 characters), and keywords in English
5. THE Site SHALL include hreflang link elements in the document head for each available locale ("es" and "en"), using absolute URLs that point to the corresponding locale version of the current page
6. THE Site SHALL include a hreflang="x-default" link element pointing to the default locale version of the current page
7. WHEN a page is rendered, THE Site SHALL derive the active locale from the URL path prefix ("/es/" for Spanish, "/en/" for English)

### Requirement 5: Locale Persistence

**User Story:** As a returning visitor, I want the site to remember my language preference, so that I don't need to switch language every time I visit.

#### Acceptance Criteria

1. WHEN a visitor selects a locale via the Language_Switcher, THE Site SHALL persist the selected locale value in a cookie with a maximum age of 365 days
2. WHEN a returning visitor accesses the site without a locale prefix in the URL path, THE Site SHALL redirect (HTTP 307) to the path prefixed with the locale value stored in the cookie within 500 milliseconds
3. IF the stored locale preference cookie is absent, THEN THE Site SHALL redirect the visitor to the Default_Locale ("es") path prefix
4. IF the stored locale preference cookie contains a value other than "es" or "en", THEN THE Site SHALL discard the invalid value, remove the cookie, and redirect the visitor to the Default_Locale ("es") path prefix
5. WHEN the Site persists the locale preference in a cookie, THE Site SHALL set the cookie with the SameSite=Lax attribute and without the HttpOnly flag so that it is readable by both server middleware and client-side code

### Requirement 6: SEO and Alternate Links

**User Story:** As the site owner, I want search engines to discover and index both language versions, so that each version ranks appropriately for its target audience.

#### Acceptance Criteria

1. THE Site SHALL include a canonical link element containing the absolute URL of the current page in its active locale
2. THE Site SHALL include hreflang alternate link elements for "es", "en", and "x-default" on every page, where each hreflang set includes a self-referencing entry for the current locale
3. THE Site SHALL generate a sitemap in XML format that lists every page URL with xhtml:link alternate entries for each locale variant ("es" and "en")
4. THE Site SHALL construct all canonical and hreflang URLs as absolute URLs including the protocol and domain

### Requirement 7: Accessible Language Indication

**User Story:** As a visitor using assistive technology, I want the language of the content to be correctly declared, so that screen readers pronounce text with the correct language rules.

#### Acceptance Criteria

1. THE Site SHALL set the HTML `lang` attribute to a valid BCP 47 language tag ("es" or "en") matching the active locale on every page, such that the rendered `<html>` element always contains the `lang` attribute corresponding to the URL locale segment.
2. WHEN content within a page is in a different language from the page locale, THE Site SHALL wrap that content in an inline element bearing a `lang` attribute set to the BCP 47 tag of the content's language (e.g., `lang="en"` for English technology names, company names, or phrases embedded within Spanish text).
3. WHEN the visitor activates the Language_Switcher, THE Site SHALL navigate to the alternate locale URL and, upon page load, THE Site SHALL render an element with `aria-live="polite"` (or equivalent mechanism) containing text that identifies the new active language, announced within 1 second of page render completion.
4. IF the requested locale is not one of the supported locales ("es", "en"), THEN THE Site SHALL fall back to the default locale ("es") and set the HTML `lang` attribute to "es".
5. THE Site SHALL ensure that no page is rendered without a valid `lang` attribute on the `<html>` element, even during client-side transitions between locales.
