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
