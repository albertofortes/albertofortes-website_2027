# Design Document: Multi-Language Support

## Overview

This design implements internationalization (i18n) for Alberto Fortes' portfolio website, supporting Spanish ("es") and English ("en") with locale-based routing, translation files, SEO metadata, and locale persistence.

The approach follows the **Next.js 16 App Router i18n pattern**: a `[lang]` dynamic segment at the root of the app directory, a `proxy.ts` file (the Next.js 16 replacement for middleware) handling locale detection and redirects, and JSON-based translation dictionaries loaded server-side.

### Key Design Decisions

1. **No third-party i18n library** — The site is small (3 pages, ~50 translation keys). The built-in Next.js pattern with JSON dictionaries is sufficient and avoids adding dependencies.
2. **`proxy.ts` for locale routing** — Next.js 16 renames `middleware.ts` to `proxy.ts`. The proxy handles cookie-based redirects and unsupported locale detection.
3. **Server-side dictionary loading** — Translation files are loaded in Server Components via an async `getDictionary()` function. No translation strings reach the client bundle.
4. **Client components receive translations as props** — The `Header` and `Hero` components (which use `"use client"`) receive pre-resolved translation objects as props rather than calling dictionary functions client-side.

## Architecture

```mermaid
graph TD
    A[Browser Request] --> B[proxy.ts]
    B -->|Check cookie & locale prefix| C{Has valid locale prefix?}
    C -->|Yes| D[Serve app/[lang]/...]
    C -->|No prefix| E{Cookie present?}
    E -->|Yes, valid| F[307 Redirect to /{cookie-locale}/path]
    E -->|No or invalid| G[Serve as /es default without redirect]
    C -->|Unsupported prefix| H[404 Not Found]
    
    D --> I[Layout: set html lang, load dictionary]
    I --> J[Page: render with translations]
    J --> K[Components receive t props]
```

### File Structure

```
src/
├── proxy.ts                          # Locale detection, redirects, cookie validation
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx               # Root layout with lang param, html lang attr
│   │   ├── page.tsx                 # Home page
│   │   ├── blog/
│   │   │   └── page.tsx             # Blog page
│   │   ├── uses/
│   │   │   └── page.tsx             # Uses page
│   │   ├── not-found.tsx            # 404 page
│   │   └── dictionaries.ts         # getDictionary() + hasLocale()
│   ├── globals.css
│   └── favicon.ico
├── dictionaries/
│   ├── es.json                      # Spanish translations
│   └── en.json                      # English translations
```

## Components and Interfaces

### proxy.ts (Locale Proxy)

Replaces the deprecated `middleware.ts` in Next.js 16. Runs before route resolution.

```typescript
// src/proxy.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const locales = ['es', 'en'] as const
const defaultLocale = 'es'
const COOKIE_NAME = 'AFS_LOCALE'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Check if pathname has a supported locale prefix
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )
  
  if (pathnameLocale) {
    // Valid locale prefix — set cookie and continue
    const response = NextResponse.next()
    response.cookies.set(COOKIE_NAME, pathnameLocale, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      httpOnly: false,
      path: '/',
    })
    return response
  }
  
  // Check for unsupported locale-like prefix (2-3 letter segment)
  const maybeLocale = pathname.split('/')[1]
  if (maybeLocale && /^[a-z]{2,3}$/.test(maybeLocale) && !locales.includes(maybeLocale as any)) {
    // Unsupported locale — let it fall through to 404 via not-found
    return NextResponse.next()
  }
  
  // No locale prefix — check cookie for returning visitors
  const cookieLocale = request.cookies.get(COOKIE_NAME)?.value
  
  if (cookieLocale && locales.includes(cookieLocale as any)) {
    // Valid cookie — redirect to prefixed path
    request.nextUrl.pathname = `/${cookieLocale}${pathname}`
    return NextResponse.redirect(request.nextUrl, 307)
  }
  
  // No cookie or invalid cookie — rewrite to default locale (no redirect, keep clean URL)
  if (cookieLocale && !locales.includes(cookieLocale as any)) {
    // Invalid cookie value — remove it
    const response = NextResponse.redirect(
      new URL(`/${defaultLocale}${pathname}`, request.url), 307
    )
    response.cookies.delete(COOKIE_NAME)
    return response
  }
  
  // First-time visitor, no cookie — rewrite to /es/... without changing URL
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`
  return NextResponse.rewrite(request.nextUrl)
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|logos|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)).*)',
  ],
}
```

### dictionaries.ts

```typescript
// src/app/[lang]/dictionaries.ts
import 'server-only'

const dictionaries = {
  es: () => import('../../dictionaries/es.json').then((m) => m.default),
  en: () => import('../../dictionaries/en.json').then((m) => m.default),
}

export type Locale = keyof typeof dictionaries
export type Dictionary = Awaited<ReturnType<typeof dictionaries['es']>>

export const locales: Locale[] = ['es', 'en']
export const defaultLocale: Locale = 'es'

export const hasLocale = (locale: string): locale is Locale =>
  locale in dictionaries

export const getDictionary = async (locale: Locale): Promise<Dictionary> =>
  dictionaries[locale]()
```

### Root Layout (app/[lang]/layout.tsx)

```typescript
// src/app/[lang]/layout.tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary, hasLocale, type Locale } from './dictionaries'
import Header from './components/Header'
import '../globals.css'

// Font imports remain the same...

export async function generateStaticParams() {
  return [{ lang: 'es' }, { lang: 'en' }]
}

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string }> }
): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const dict = await getDictionary(lang)
  const baseUrl = 'https://albertofortes.com'
  const path = '' // root page
  
  return {
    title: dict.metadata.home.title,
    description: dict.metadata.home.description,
    keywords: dict.metadata.home.keywords,
    alternates: {
      canonical: `${baseUrl}${lang === 'es' ? '' : `/${lang}`}${path}`,
      languages: {
        'es': `${baseUrl}${path}`,
        'en': `${baseUrl}/en${path}`,
        'x-default': `${baseUrl}${path}`,
      },
    },
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)

  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased`}>
      <body>
        <Header lang={lang} translations={dict.header} />
        {children}
      </body>
    </html>
  )
}
```

### LanguageSwitcher Component

```typescript
// src/app/[lang]/components/LanguageSwitcher.tsx
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

type Props = {
  currentLocale: string
  ariaLabel: string
}

export default function LanguageSwitcher({ currentLocale, ariaLabel }: Props) {
  const pathname = usePathname()
  
  function getAlternatePath(): string {
    const targetLocale = currentLocale === 'es' ? 'en' : 'es'
    
    // Remove current locale prefix if present
    let cleanPath = pathname
    if (pathname.startsWith(`/${currentLocale}/`)) {
      cleanPath = pathname.slice(currentLocale.length + 1)
    } else if (pathname === `/${currentLocale}`) {
      cleanPath = '/'
    }
    
    // Build target URL
    if (targetLocale === 'es') {
      return cleanPath || '/'
    }
    return `/${targetLocale}${cleanPath}`
  }
  
  const targetLocale = currentLocale === 'es' ? 'en' : 'es'
  const targetLabel = targetLocale.toUpperCase()
  
  return (
    <Link
      href={getAlternatePath()}
      locale={false}
      aria-label={ariaLabel}
      hrefLang={targetLocale}
    >
      {targetLabel}
    </Link>
  )
}
```

### Header Component (updated)

The Header component receives `lang` and `translations` props from the layout. The LanguageSwitcher renders beside the menu button.

```typescript
// src/app/[lang]/components/Header.tsx
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import LanguageSwitcher from './LanguageSwitcher'
import styles from './Header.module.css'

type Props = {
  lang: string
  translations: {
    navHome: string
    navBlog: string
    navUses: string
    ariaNavLabel: string
    ariaMenuOpen: string
    ariaMenuClose: string
    ariaSwitchLang: string
  }
}

export default function Header({ lang, translations: t }: Props) {
  // ... existing menu logic unchanged ...
  
  const navLinks = [
    { href: lang === 'es' ? '/' : `/${lang}`, label: t.navHome },
    { href: lang === 'es' ? '/blog' : `/${lang}/blog`, label: t.navBlog },
    { href: lang === 'es' ? '/uses' : `/${lang}/uses`, label: t.navUses },
  ]

  return (
    <header className={styles.header}>
      <nav aria-label={t.ariaNavLabel}>
        <div className={styles.wrapper}>
          <Link href={lang === 'es' ? '/' : `/${lang}`} className={styles.logo}>
            Alberto Fortes
          </Link>
          {/* ... tagline ... */}
          <LanguageSwitcher currentLocale={lang} ariaLabel={t.ariaSwitchLang} />
          <button ref={menuButtonRef} /* ... */ />
        </div>
      </nav>
      {/* ... overlay menu ... */}
    </header>
  )
}
```

### Locale Announcement (Accessibility)

After client-side navigation between locales, an `aria-live` region announces the language change:

```typescript
// src/app/[lang]/components/LocaleAnnouncer.tsx
'use client'

import { useEffect, useState } from 'react'

type Props = {
  locale: string
  message: string // e.g., "Idioma cambiado a español" or "Language changed to English"
}

export default function LocaleAnnouncer({ locale, message }: Props) {
  const [announcement, setAnnouncement] = useState('')
  
  useEffect(() => {
    // Announce after mount (navigation completed)
    const timer = setTimeout(() => setAnnouncement(message), 100)
    return () => clearTimeout(timer)
  }, [locale, message])
  
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  )
}
```

## Data Models

### Translation File Structure (JSON)

```json
{
  "metadata": {
    "home": {
      "title": "Alberto Fortes | Senior Frontend Developer",
      "description": "Senior Frontend Developer con más de 20 años...",
      "keywords": "Alberto Fortes, Frontend Developer, ..."
    },
    "blog": { "title": "...", "description": "...", "keywords": "..." },
    "uses": { "title": "...", "description": "...", "keywords": "..." }
  },
  "header": {
    "navHome": "Inicio",
    "navBlog": "Blog",
    "navUses": "Uses",
    "ariaNavLabel": "Navegación principal",
    "ariaMenuOpen": "Abrir menú de navegación",
    "ariaMenuClose": "Cerrar menú de navegación",
    "ariaSwitchLang": "Cambiar idioma, actual: Español"
  },
  "hero": {
    "greeting": "Hola, soy Alberto Fortes,",
    "title": "Senior Frontend & Full Stack Developer",
    "subtitle": "Construyo experiencias digitales accesibles, escalables y humanas"
  },
  "about": {
    "heading": "Un poquito sobre mi",
    "intro": "Soy Alberto Fortes, ...",
    "career": "Mi carrera comenzó en la filosofía...",
    "vision": "Trabajo con una visión holística...",
    "servicesHeading": "¿Qué hago / servicios?",
    "services": ["Full Stack Development: ...", "..."],
    "linksHeading": "Algunos links",
    "linkedinText": "Mi CV en",
    "linkedinTitle": "Mi currículum profesional en Linkedin",
    "shopsIntro": "Tengo un par de tiendas de camisetas:",
    "nerdStudiosTitle": "Tienda para hacer regalos a informáticos...",
    "teePublicTitle": "Nerd Studios Tees in Tee Public"
  },
  "clients": {
    "heading": "Marcas en las que he trabajado",
    "logoAltPrefix": "Logo de"
  },
  "footer": {
    "text": "2026 Alberto Fortes. Creado con React JavaScript, NextJS, HTML5, CSS Modules",
    "cookiesLink": "Ver cookies"
  },
  "localeAnnouncement": "Idioma cambiado a español"
}
```

### Cookie Schema

| Field | Value |
|-------|-------|
| Name | `AFS_LOCALE` |
| Value | `"es"` or `"en"` |
| Max-Age | `31536000` (365 days) |
| Path | `/` |
| SameSite | `Lax` |
| HttpOnly | `false` |

### Sitemap Structure

Generated via `src/app/sitemap.ts` using Next.js App Router's built-in sitemap convention:

```typescript
// src/app/sitemap.ts
import type { MetadataRoute } from 'next'

const baseUrl = 'https://albertofortes.com'
const pages = ['', '/blog', '/uses']

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) => [
    {
      url: `${baseUrl}${page || '/'}`,
      alternates: {
        languages: {
          es: `${baseUrl}${page || '/'}`,
          en: `${baseUrl}/en${page || '/'}`,
        },
      },
    },
    {
      url: `${baseUrl}/en${page || '/'}`,
      alternates: {
        languages: {
          es: `${baseUrl}${page || '/'}`,
          en: `${baseUrl}/en${page || '/'}`,
        },
      },
    },
  ])
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Locale resolution from URL prefix

*For any* URL path with a locale prefix, the system SHALL resolve the locale from the prefix correctly: paths starting with `/es` resolve to Spanish, paths starting with `/en` resolve to English, paths with no recognized locale prefix resolve to the default locale ("es"), and paths with any other 2-3 letter prefix that doesn't match a supported locale result in a 404.

**Validates: Requirements 1.1, 1.3, 1.4, 1.5, 1.6, 1.7**

### Property 2: Language switcher URL generation

*For any* valid page path and current locale, activating the language switcher SHALL produce a URL that points to the same page in the alternate locale, with the correct locale prefix applied (or omitted for the default locale).

**Validates: Requirements 2.2**

### Property 3: HTML lang attribute consistency

*For any* page rendered in a supported locale, the `<html>` element SHALL always contain a `lang` attribute whose value equals the active locale's BCP 47 tag, at all times including during client-side transitions.

**Validates: Requirements 2.6, 3.6, 4.1, 4.2, 7.1, 7.5**

### Property 4: Translation file key symmetry

*For any* key that exists in one locale's translation file, the same key SHALL exist in all other supported locale translation files, ensuring structural equivalence between dictionaries.

**Validates: Requirements 3.1**

### Property 5: Translation fallback to default locale

*For any* translation key, if the key is missing from the active locale's translation file, the system SHALL return the value from the default locale ("es") translation file without error.

**Validates: Requirements 3.8**

### Property 6: Metadata length constraints and localization

*For any* page rendered in any supported locale, the page title SHALL be at most 60 characters, the meta description SHALL be at most 160 characters, and both SHALL be in the language corresponding to the active locale.

**Validates: Requirements 4.3, 4.4**

### Property 7: Hreflang and canonical URL correctness

*For any* page rendered in any supported locale, the document head SHALL contain a canonical link with an absolute URL, hreflang link elements for "es", "en", and "x-default" with absolute URLs pointing to the respective locale versions, and a self-referencing hreflang entry for the current locale.

**Validates: Requirements 4.5, 4.6, 6.1, 6.2, 6.4**

### Property 8: Cookie-based locale persistence and redirect

*For any* visitor who has previously selected a locale, when they access the site without a locale prefix, the proxy SHALL redirect (HTTP 307) to the path prefixed with the stored locale value. If the stored value is not a supported locale, the proxy SHALL discard it and redirect to the default locale.

**Validates: Requirements 5.1, 5.2, 5.4**

### Property 9: Sitemap locale completeness

*For any* page that exists on the site, the sitemap SHALL contain entries for every supported locale variant of that page, each with `xhtml:link` alternate entries referencing all locale variants.

**Validates: Requirements 6.3**

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Unsupported locale prefix in URL (e.g., `/fr/blog`) | Proxy allows request through; `[lang]` route calls `notFound()` via `hasLocale()` check → 404 page |
| Missing translation key in active locale | `getDictionary()` returns full dictionary; component-level fallback reads from `es.json` for missing keys |
| Invalid cookie value (not "es" or "en") | Proxy deletes cookie and redirects to `/es/...` |
| Cookie absent for returning visitor | Proxy rewrites to `/es/...` without redirect (clean URL) |
| Network error during dictionary load | Server Component throws; Next.js error boundary renders `error.tsx` |
| Client-side navigation between locales | Next.js App Router handles via Link prefetch; no full page reload |

## Testing Strategy

### Unit Tests (Example-Based)

- Verify `hasLocale()` returns `true` for "es" and "en", `false` for other strings
- Verify `getDictionary('es')` returns the Spanish dictionary object
- Verify LanguageSwitcher generates correct paths for known page/locale combinations
- Verify cookie attributes (SameSite=Lax, no HttpOnly, max-age 365 days)
- Verify aria-label on the language switcher conveys purpose and current state
- Verify hreflang links render for a specific page

### Property-Based Tests

Property-based testing is appropriate for this feature because:
- Locale resolution has clear input/output behavior (URL → locale)
- URL generation for language switching is a pure function (current path + locale → new path)
- Translation key symmetry is a structural property across all keys
- Metadata constraints (length limits) apply universally

**Library**: `fast-check` (TypeScript/JavaScript property-based testing)
**Configuration**: Minimum 100 iterations per property test

Each property test references its design property:
- **Feature: multi-language, Property 1: Locale resolution from URL prefix**
- **Feature: multi-language, Property 2: Language switcher URL generation**
- **Feature: multi-language, Property 4: Translation file key symmetry**
- **Feature: multi-language, Property 5: Translation fallback to default locale**
- **Feature: multi-language, Property 6: Metadata length constraints**
- **Feature: multi-language, Property 8: Cookie-based locale persistence and redirect**

### Integration Tests

- Full page render with each locale verifying correct content language
- Proxy redirect behavior with various cookie states
- Sitemap XML output validation
- Accessibility: keyboard navigation of language switcher, aria-live announcement

### What Is Not Covered by PBT

- Visual rendering of language switcher (use snapshot/visual tests)
- aria-live announcement timing (use integration test with timing assertion)
- DOM structure equivalence across locales (use snapshot comparison)
