# Requirements Document

## Introduction

Some public URLs of the site return HTTP 404 because of typos in article titles, missing path segments, or other historical factors. For example, `/blog/desplegar-una-aplicación-nextja-en-vps-clouding` should reach `/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding`, and `/react-refs-in-a-glance` should reach `/blog/react-refs-in-a-glance`.

This feature introduces a data-driven redirect mechanism. Broken URLs are declared in two separate lists, one for permanent redirects (HTTP 301) and one for temporary redirects (HTTP 302), stored in a dedicated module and consumed by the `redirects()` function in `next.config.ts`. Adding a new broken URL must be a one-line change in the correct list.

The installed Next.js version has breaking changes compared to earlier versions, so the `redirects()` behavior (including the `statusCode` property and handling of non-ASCII sources) must be checked against the documentation in `node_modules/next/dist/docs/` before implementation.

Redirect sources and destinations are written without a locale prefix (`/es` or `/en`). The existing locale proxy (`src/proxy.ts`, locales `es` and `en`, default `es`, cookie `AFS_LOCALE`) adds the locale afterwards. Redirects declared in `next.config.ts` run before the proxy.

## Glossary

- **Redirect_System**: The combination of the Redirect_Lists module and the `redirects()` function in `next.config.ts` that turns list entries into HTTP redirects.
- **Redirect_Lists**: The dedicated module (for example `src/lib/redirects.ts`) that exports the Permanent_List and the Temporary_List.
- **Permanent_List**: The list of Redirect_Entry items answered with HTTP status 301.
- **Temporary_List**: The list of Redirect_Entry items answered with HTTP status 302.
- **Redirect_Entry**: An object with a `source` string and a `destination` string, both written without a locale prefix.
- **Source_Path**: The `source` value of a Redirect_Entry, written as readable text (accented characters allowed, for example `aplicación`).
- **Destination_Path**: The `destination` value of a Redirect_Entry.
- **Encoded_Path**: The percent-encoded form of a Source_Path as sent by browsers and crawlers (for example `aplicaci%C3%B3n`).
- **Locale_Proxy**: The Next.js proxy in `src/proxy.ts` that adds the locale to unprefixed paths.
- **Blog_Content_Directory**: The directory `data/blog`, which contains one markdown file per blog article.
- **Blog_Destination**: A Destination_Path that starts with `/blog/` and identifies an article by slug.
- **Redirect_Tests**: The automated vitest tests that validate the Redirect_Lists data.

## Requirements

### Requirement 1: Permanent redirects with status 301

**User Story:** As a site owner, I want permanent redirects to answer with HTTP 301, so that search engines transfer ranking to the correct URL.

#### Acceptance Criteria

1. THE Redirect_System SHALL register every Redirect_Entry of the Permanent_List with `statusCode` set to 301.
2. WHEN a client requests the Source_Path of a Permanent_List entry, THE Redirect_System SHALL respond with HTTP status 301 and a `Location` header that points to the Destination_Path.
3. THE Redirect_System SHALL NOT use the `permanent` property in any redirect entry, because the `permanent` property yields status 308 or 307.

### Requirement 2: Temporary redirects with status 302

**User Story:** As a site owner, I want temporary redirects to answer with HTTP 302, so that I can correct a typo without telling search engines to replace the original URL permanently.

#### Acceptance Criteria

1. THE Redirect_System SHALL register every Redirect_Entry of the Temporary_List with `statusCode` set to 302.
2. WHEN a client requests the Source_Path of a Temporary_List entry, THE Redirect_System SHALL respond with HTTP status 302 and a `Location` header that points to the Destination_Path.

### Requirement 3: Separate, dedicated redirect lists

**User Story:** As a site owner, I want the permanent and temporary redirects stored as two plain data lists in one dedicated file, so that I can find and review all redirects in one place.

#### Acceptance Criteria

1. THE Redirect_Lists SHALL export the Permanent_List and the Temporary_List as two separate arrays of Redirect_Entry items.
2. THE Redirect_Lists SHALL reside in a single module that is separate from `next.config.ts`.
3. THE `next.config.ts` file SHALL import the Redirect_Lists through a relative import path.
4. THE Redirect_Lists SHALL contain the entry `/react-refs-in-a-glance` to `/blog/react-refs-in-a-glance` in the Permanent_List.
5. THE Redirect_Lists SHALL contain the entry `/blog/desplegar-una-aplicación-nextja-en-vps-clouding` to `/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding` in the Temporary_List.

### Requirement 4: One-line additions

**User Story:** As a site owner, I want to add a new broken URL by writing a single line in the right list, so that fixing a 404 takes seconds.

#### Acceptance Criteria

1. WHEN a developer adds one Redirect_Entry line to the Permanent_List or the Temporary_List, THE Redirect_System SHALL serve the new redirect with the status code of that list without any other source file change.
2. THE Redirect_Lists SHALL include a comment above each list that states when to use that list (301 for permanent moves and renamed URLs, 302 for temporary corrections).
3. THE Redirect_Lists SHALL include a comment that shows the format of a Redirect_Entry.

### Requirement 5: Locale-agnostic sources and destinations

**User Story:** As a site owner, I want to write redirects without `/es` or `/en`, so that each entry is written once and the existing locale handling stays in charge of language.

#### Acceptance Criteria

1. THE Redirect_Lists SHALL store every Source_Path and Destination_Path without a locale prefix.
2. THE Redirect_System SHALL register exactly one redirect per Redirect_Entry, without generating `/es` or `/en` variants.
3. WHEN a redirect Destination_Path has no locale prefix, THE Locale_Proxy SHALL add the locale to the resulting request.
4. WHEN a first-time visitor without the `AFS_LOCALE` cookie requests a Source_Path, THE Redirect_System SHALL complete the redirect and locale resolution with a single redirect hop followed by the page response.

### Requirement 6: Accented characters in sources

**User Story:** As a site owner, I want to write sources with readable accented text, so that the lists remain easy to read and still match what browsers actually request.

#### Acceptance Criteria

1. THE Redirect_Lists SHALL store Source_Path values as readable text, including accented characters.
2. WHEN a client requests the Encoded_Path of a Source_Path that contains non-ASCII characters, THE Redirect_System SHALL respond with the redirect defined for that Source_Path.
3. WHEN a client requests the raw (unencoded) form of a Source_Path that contains non-ASCII characters, THE Redirect_System SHALL respond with the redirect defined for that Source_Path.
4. IF a Source_Path contains only ASCII characters, THEN THE Redirect_System SHALL register a single redirect for that Redirect_Entry.

### Requirement 7: Data validation tests

**User Story:** As a developer, I want automated tests on the redirect data, so that mistakes in the lists are caught before deployment.

#### Acceptance Criteria

1. THE Redirect_Tests SHALL verify that no Source_Path appears more than once across the Permanent_List and the Temporary_List combined.
2. THE Redirect_Tests SHALL verify that every Source_Path and every Destination_Path starts with the character "/".
3. THE Redirect_Tests SHALL verify that every Blog_Destination refers to a markdown file that exists in the Blog_Content_Directory.
4. THE Redirect_Tests SHALL verify that no Source_Path equals its own Destination_Path.
5. THE Redirect_Tests SHALL verify that no Source_Path or Destination_Path starts with `/es` or `/en` as a locale prefix segment.
6. IF a Redirect_Tests check fails, THEN THE Redirect_Tests SHALL report the offending Redirect_Entry in the failure message.

### Requirement 8: Verification against current Next.js documentation

**User Story:** As a developer, I want the implementation checked against the installed Next.js documentation, so that the redirect configuration works with this version's breaking changes.

#### Acceptance Criteria

1. THE implementation SHALL follow the `redirects()` documentation in `node_modules/next/dist/docs/` for the installed Next.js version.
2. THE implementation SHALL confirm from that documentation that the `statusCode` property is supported for redirect entries.
3. THE implementation SHALL confirm from that documentation or by runtime verification how non-ASCII Source_Path values are matched.

### Requirement 9: Manual status code verification

**User Story:** As a site owner, I want a documented manual check of the real HTTP responses, so that I can confirm the 301 and 302 codes on a running server.

#### Acceptance Criteria

1. THE Redirect_Lists module SHALL include a comment that shows the `curl -I` commands to check the status code and `Location` header of a redirect.
2. WHEN the `curl -I` command is run against the Source_Path of the Permanent_List example, THE Redirect_System SHALL return status 301.
3. WHEN the `curl -I` command is run against the Encoded_Path of the Temporary_List example, THE Redirect_System SHALL return status 302.
4. WHEN the `curl -I` command is run against the raw accented form of the Temporary_List example, THE Redirect_System SHALL return status 302.
