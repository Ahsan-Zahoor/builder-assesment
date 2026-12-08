import { createContext, useContext } from 'react'
import type { BuilderState, SystemLine } from './types'

export interface Store {
  state: BuilderState
  qtyOf: (productId: string, variantId: string) => number
  setQty: (productId: string, variantId: string, qty: number) => void
  selectVariant: (productId: string, variantId: string) => void
  toggleStep: (stepId: string) => void
  nextStep: (stepId: string) => void
  selectedCount: (stepId: string) => number
  lines: SystemLine[]
  totals: { total: number; original: number; savings: number; monthly: number }
  save: () => void
  justSaved: boolean
}

export const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
