# Design Document: Switch Language Without Reloading

## Overview

This design transforms the existing language switcher from a full-page navigation (`<Link>` causing a server re-render) to a client-side locale swap that preserves scroll position and avoids any visible page reload.

### Current Architecture (Problem)

```
LanguageSwitcher click → <Link> navigation → Next.js router navigates to /en/...
→ Server Component re-renders layout.tsx → full React tree re-mount → scroll resets to top
```

The `dictionaries.ts` module uses `import 'server-only'`, so translations are only available on the server. All components receive translations as props from server components.

### New Architecture (Solution)

```
LanguageSwitcher click → update LocaleContext state → fetch target dictionary (client-side)
→ React re-renders with new translations via context → scroll stays → URL + cookie + lang attr updated
```

### Key Design Decisions

1. **Client-side dictionary loading via a parallel `dictionaries-client.ts`** — We create a client-safe dictionary loader (without `import 'server-only'`) that fetches JSON files at runtime. The server-side loader remains unchanged for SSR/SEO.
2. **React Context (`LocaleContext`) wraps the entire app** — A `LocaleProvider` holds the current locale and dictionary in state. All components consume translations from context instead of props.
3. **`window.history.replaceState` for URL update** — We avoid `router.push` (which triggers server navigation) and instead use the History API to update the URL silently.
4. **Hybrid hydration** — The layout still server-renders with the correct locale (for SEO, initial load, crawlers). The context initializes from the server-rendered props, and subsequent switches happen entirely client-side.
5. **No UI change to LanguageSwitcher** — The component keeps its visual appearance (a button/link showing "EN" or "ES"). Only the `onClick` behavior changes: from navigation to a context update.

## Architecture

```mermaid
graph TD
    A[Layout SSR] -->|initialLocale + initialDictionary| B[LocaleProvider]
    B --> C[Header]
    B --> D[Page Content]
    B --> E[Footer]
    
    C --> F[LanguageSwitcher]
    F -->|onClick| G[switchLocale fn from context]
    G --> H[Fetch target dictionary client-side]
    H --> I[Update context state: locale + dictionary]
    I --> J[All consumers re-render with new translations]
    
    G --> K[history.replaceState new URL]
    G --> L[document.documentElement.lang = newLocale]
    G --> M[document.cookie = AFS_LOCALE=newLocale]
    G --> N[aria-live announcement]
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant LanguageSwitcher
    participant LocaleContext
    participant DictionaryLoader
    participant Browser

    User->>LanguageSwitcher: Click "EN"
    LanguageSwitcher->>LocaleContext: switchLocale("en")
    LocaleContext->>DictionaryLoader: loadDictionary("en")
    DictionaryLoader-->>LocaleContext: English dictionary JSON
    LocaleContext->>LocaleContext: setState({locale: "en", dict: enDict})
    LocaleContext->>Browser: history.replaceState(null, "", "/en/...")
    LocaleContext->>Browser: document.documentElement.lang = "en"
    LocaleContext->>Browser: setCookie("AFS_LOCALE", "en")
    LocaleContext-->>User: All text re-renders in English, scroll unchanged
```

## Components and Interfaces

### 1. LocaleContext (`src/app/[lang]/context/LocaleContext.tsx`)

The central piece. A React Context that holds locale state and exposes a `switchLocale` function.

```typescript
// src/app/[lang]/context/LocaleContext.tsx
'use client'

import { createContext, useContext, useState, useCallback, useTransition } from 'react'
import type { Dictionary } from '../dictionaries'
import { loadDictionaryClient } from '../dictionaries-client'

type LocaleContextValue = {
  locale: string
  dictionary: Dictionary
  switchLocale: (targetLocale: string) => void
  isPending: boolean
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider')
  return ctx
}

type ProviderProps = {
  initialLocale: string
  initialDictionary: Dictionary
  children: React.ReactNode
}

export function LocaleProvider({ initialLocale, initialDictionary, children }: ProviderProps) {
  const [locale, setLocale] = useState(initialLocale)
  const [dictionary, setDictionary] = useState<Dictionary>(initialDictionary)
  const [isPending, startTransition] = useTransition()

  const switchLocale = useCallback((targetLocale: string) => {
    if (targetLocale === locale) return

    startTransition(async () => {
      // Load new dictionary
      const newDict = await loadDictionaryClient(targetLocale)
      
      // Update state
      setLocale(targetLocale)
      setDictionary(newDict)

      // Update URL without navigation
      const currentPath = window.location.pathname
      const cleanPath = currentPath.replace(/^\/(es|en)/, '') || '/'
      const newPath = `/${targetLocale}${cleanPath === '/' ? '' : cleanPath}`
      window.history.replaceState(null, '', newPath)

      // Update <html lang>
      document.documentElement.lang = targetLocale

      // Update cookie
      document.cookie = `AFS_LOCALE=${targetLocale};path=/;max-age=31536000;SameSite=Lax`
    })
  }, [locale])

  return (
    <LocaleContext.Provider value={{ locale, dictionary, switchLocale, isPending }}>
      {children}
    </LocaleContext.Provider>
  )
}
```

### 2. Client Dictionary Loader (`src/app/[lang]/dictionaries-client.ts`)

A client-safe version of the dictionary loader. Does NOT import `server-only`.

```typescript
// src/app/[lang]/dictionaries-client.ts
import type { Dictionary } from './dictionaries'

const dictionaryCache = new Map<string, Dictionary>()

const dictionaryImports: Record<string, () => Promise<Dictionary>> = {
  es: () => import('../../dictionaries/es.json').then((m) => m.default),
  en: () => import('../../dictionaries/en.json').then((m) => m.default),
}

export async function loadDictionaryClient(locale: string): Promise<Dictionary> {
  if (dictionaryCache.has(locale)) {
    return dictionaryCache.get(locale)!
  }

  const loader = dictionaryImports[locale]
  if (!loader) {
    throw new Error(`Unsupported locale: ${locale}`)
  }

  const dict = await loader()
  dictionaryCache.set(locale, dict)
  return dict
}
```

Key decisions:
- Uses dynamic `import()` so dictionaries are code-split (only loaded when needed)
- Caches loaded dictionaries so switching back is instant
- No `server-only` import — safe for client components

### 3. Updated Layout (`src/app/[lang]/layout.tsx`)

Wraps the page with `LocaleProvider`, passing the server-loaded dictionary as initial state.

```typescript
// Key change in layout.tsx
import { LocaleProvider } from './context/LocaleContext'

export default async function RootLayout({ children, params }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased`}>
      <body>
        <LocaleProvider initialLocale={lang} initialDictionary={dict}>
          <LocaleAnnouncer />
          <Header />
          {children}
        </LocaleProvider>
      </body>
    </html>
  )
}
```

### 4. Updated LanguageSwitcher (`src/app/[lang]/components/LanguageSwitcher.tsx`)

Replaces `<Link>` navigation with an `onClick` handler that calls `switchLocale`. The visual output remains identical.

```typescript
'use client'

import { useLocale } from '../context/LocaleContext'
import styles from './LanguageSwitcher.module.css'

export default function LanguageSwitcher() {
  const { locale, switchLocale } = useLocale()

  const targetLocale = locale === 'es' ? 'en' : 'es'
  const targetLabel = targetLocale.toUpperCase()

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    switchLocale(targetLocale)
  }

  // Compute href for accessibility (right-click → open in new tab still works)
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : ''
  const cleanPath = currentPath.replace(/^\/(es|en)/, '') || '/'
  const href = `/${targetLocale}${cleanPath === '/' ? '' : cleanPath}`

  return (
    <a
      href={href}
      onClick={handleClick}
      className={styles.switcher}
      aria-label={`Switch to ${targetLocale === 'en' ? 'English' : 'Español'}`}
      hrefLang={targetLocale}
    >
      {targetLabel}
    </a>
  )
}
```

Design decisions:
- Uses `<a>` with `href` instead of `<Link>` — preserves right-click/open-in-new-tab behavior and SEO crawlability
- `onClick` prevents default and calls context's `switchLocale`
- `aria-label` is now derived from context (no longer needs to be passed as prop)

### 5. Updated Components (Hero, AboutMe, Clients, Footer, Header)

All components switch from receiving `translations` as props to consuming from `useLocale()` context.

```typescript
// Example: Hero.tsx
'use client'
import { useLocale } from '../context/LocaleContext'

export default function Hero() {
  const { dictionary } = useLocale()
  const t = dictionary.hero
  // ... render using t.greeting, t.title, t.subtitle
}
```

```typescript
// Example: Header.tsx  
'use client'
import { useLocale } from '../context/LocaleContext'

export default function Header() {
  const { locale, dictionary } = useLocale()
  const t = dictionary.header
  // ... render nav links using locale for href generation
}
```

The page component (`page.tsx`) still server-renders and passes the initial dictionary into the provider. But all child components read from context, so when the context updates, they re-render with new translations instantly.

### 6. Updated LocaleAnnouncer

Now reads from context and announces when locale changes:

```typescript
'use client'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../context/LocaleContext'

export default function LocaleAnnouncer() {
  const { locale, dictionary } = useLocale()
  const [announcement, setAnnouncement] = useState('')
  const prevLocale = useRef(locale)

  useEffect(() => {
    if (prevLocale.current !== locale) {
      // Locale changed — announce
      const timer = setTimeout(() => {
        setAnnouncement(dictionary.localeAnnouncement)
      }, 100)
      prevLocale.current = locale
      return () => clearTimeout(timer)
    }
  }, [locale, dictionary.localeAnnouncement])

  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  )
}
```

### 7. Page Component Adaptation (`page.tsx`)

The server component page still loads the dictionary for SSR/SEO but passes it through the provider. Child components consume from context:

```typescript
// src/app/[lang]/page.tsx
import { getDictionary, hasLocale } from './dictionaries'
import { notFound } from 'next/navigation'
import Hero from './components/Hero'
import AboutMe from './components/AboutMe'
import Clients from './components/Clients'
import Footer from './components/Footer'

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  // Dictionary is loaded by the layout and passed to LocaleProvider
  // Child components read from context — no props needed
  return (
    <main>
      <Hero />
      <AboutMe />
      <Clients />
      <Footer />
    </main>
  )
}
```

## Data Models

### LocaleContext State

| Field | Type | Description |
|-------|------|-------------|
| `locale` | `string` | Current active locale ("es" or "en") |
| `dictionary` | `Dictionary` | Full translation object for current locale |
| `switchLocale` | `(locale: string) => void` | Function to trigger client-side locale swap |
| `isPending` | `boolean` | True while loading new dictionary (for loading indicators) |

### Dictionary Cache (Client-side)

```typescript
Map<string, Dictionary>
// Key: locale string ("es", "en")
// Value: full dictionary object
```

The cache lives in module scope within `dictionaries-client.ts`. It persists for the page session, making subsequent switches instant.

### Browser State Updates on Switch

| Target | Update Method | Value |
|--------|--------------|-------|
| URL | `history.replaceState` | `/{targetLocale}/{path}` |
| `<html lang>` | `document.documentElement.lang` | target locale |
| Cookie `AFS_LOCALE` | `document.cookie` | target locale, 1-year expiry |
| aria-live region | React state update | locale announcement string |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Scroll position preservation

*For any* page scroll position and any locale switch (es→en or en→es), the window scroll position (`scrollY`) after the switch completes SHALL equal the scroll position immediately before the switch.

**Validates: Requirements 1.3**

### Property 2: Translation content correctness after switch

*For any* locale switch to a target locale, every rendered translation string in the DOM SHALL match the corresponding value in the target locale's dictionary JSON file.

**Validates: Requirements 1.4**

### Property 3: Locale state consistency after switch

*For any* locale switch to a target locale, after the switch completes: (a) `window.location.pathname` SHALL contain the target locale prefix, (b) `document.documentElement.lang` SHALL equal the target locale, and (c) the `AFS_LOCALE` cookie SHALL equal the target locale value.

**Validates: Requirements 1.3, 1.4**

### Property 4: Dictionary loading round-trip

*For any* supported locale string, calling `loadDictionaryClient(locale)` and then accessing any key that exists in the source JSON file SHALL return the same value as the source JSON contains.

**Validates: Requirements 1.4**

### Property 5: URL generation correctness

*For any* current pathname with a locale prefix and any target locale, the URL computed by `switchLocale` SHALL equal `/{targetLocale}/{pathWithoutLocalePrefix}`, preserving the path segments after the locale prefix.

**Validates: Requirements 1.3**

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Dictionary fetch fails (network error) | `switchLocale` catches the error, locale stays unchanged, console.error logs the failure. Optionally show a toast notification. |
| Unsupported locale passed to `switchLocale` | `loadDictionaryClient` throws; error is caught, no state change occurs |
| Context used outside provider | `useLocale()` throws with clear error message: "useLocale must be used within LocaleProvider" |
| SSR (no `window` object) | `switchLocale` is never called during SSR; `href` computation in LanguageSwitcher uses a fallback path derived from props |
| User clicks switcher while a switch is pending (`isPending = true`) | The `startTransition` batches; the latest switch wins. No race condition because state updates are sequential. |
| Browser without History API support | Extremely rare (IE9-). The URL won't update but translations will still switch. Cookie and lang attr still update. |

## Testing Strategy

### Unit Tests (Example-Based)

- `loadDictionaryClient('es')` returns a dictionary with expected top-level keys
- `loadDictionaryClient('fr')` throws an error for unsupported locale
- Dictionary cache returns same reference on second call (caching works)
- `switchLocale` computes correct URL for known path/locale combinations (e.g., `/es/blog` → `/en/blog`)
- LanguageSwitcher renders correct `href` and `hrefLang` attributes
- After `switchLocale`, `document.documentElement.lang` is updated
- After `switchLocale`, cookie is set with correct attributes

### Property-Based Tests

Property-based testing is appropriate for this feature because:
- URL path transformation (strip locale prefix, prepend new one) is a pure string function with many possible inputs
- Dictionary loading is a round-trip (load → access key → matches source)
- Scroll preservation is a universal invariant

**Library**: `fast-check` (TypeScript/JavaScript property-based testing)
**Configuration**: Minimum 100 iterations per property test

Each property test references its design property:
- **Feature: switch-language-without-reloading, Property 4: Dictionary loading round-trip**
- **Feature: switch-language-without-reloading, Property 5: URL generation correctness**

Properties 1, 2, and 3 involve DOM/browser state and are better validated as integration tests (e.g., Playwright) since they require a real browser environment. Properties 4 and 5 are pure functions ideal for PBT.

### Integration Tests (Playwright / Browser)

- Click language switcher → verify no navigation event fired (page stays mounted)
- Click language switcher → verify scroll position unchanged
- Click language switcher → verify all visible text matches target dictionary
- Click language switcher → verify URL, lang attr, and cookie updated
- Right-click switcher → open in new tab → verify full page loads in target locale
- Screen reader test: verify aria-live region announces language change
- Rapid switching (es→en→es) → verify final state is consistent

### What Is Not Covered by PBT

- Visual appearance of LanguageSwitcher (snapshot tests)
- Scroll position preservation (browser integration test)
- aria-live announcement timing (integration test)
- Network failure handling (mock-based unit test)
