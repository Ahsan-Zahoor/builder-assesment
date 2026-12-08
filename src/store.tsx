import { useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { catalog, defaultVariantId, isLocked, maxQtyOf, productsById, DEFAULT_VARIANT } from './catalog'
import { StoreContext, type Store } from './storeContext'
import type { BuilderState, Qty, SystemLine } from './types'

const STORAGE_KEY = 'bundle-builder:saved-system:v1'

type Action =
  | { type: 'setQty'; productId: string; variantId: string; qty: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'toggleStep'; stepId: string }
  | { type: 'nextStep'; stepId: string }

function seedState(): BuilderState {
  return {
    qty: structuredClone(catalog.seed.qty),
    activeVariant: Object.fromEntries(catalog.products.map((p) => [p.id, defaultVariantId(p)])),
    openSteps: [...catalog.seed.openSteps],
  }
}

/** Saved state is validated against the catalog so stale/corrupt data can't break the app. */
function loadSaved(): BuilderState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as Partial<BuilderState>
    const base = seedState()
    const qty: Qty = {}
    for (const [pid, variants] of Object.entries(saved.qty ?? {})) {
      const product = productsById.get(pid)
      if (!product) continue
      for (const [vid, n] of Object.entries(variants)) {
        const valid = product.variants ? product.variants.some((v) => v.id === vid) : vid === DEFAULT_VARIANT
        if (valid && Number.isInteger(n) && n > 0) (qty[pid] ??= {})[vid] = Math.min(n, maxQtyOf(product))
      }
    }
    for (const p of catalog.products) {
      if (isLocked(p) && !qty[p.id]) qty[p.id] = { [defaultVariantId(p)]: 1 }
    }
    const activeVariant = { ...base.activeVariant }
    for (const [pid, vid] of Object.entries(saved.activeVariant ?? {})) {
      if (productsById.get(pid)?.variants?.some((v) => v.id === vid)) activeVariant[pid] = vid
    }
    const stepIds = new Set(catalog.steps.map((s) => s.id))
    const openSteps = (saved.openSteps ?? base.openSteps).filter((id) => stepIds.has(id))
    return { qty, activeVariant, openSteps }
  } catch {
    return null
  }
}

function reducer(state: BuilderState, action: Action): BuilderState {
  switch (action.type) {
    case 'setQty': {
      const product = productsById.get(action.productId)
      if (!product || isLocked(product)) return state
      const qty = Math.max(0, Math.min(action.qty, maxQtyOf(product)))
      const variants = { ...state.qty[action.productId], [action.variantId]: qty }
      if (qty === 0) delete variants[action.variantId]
      return { ...state, qty: { ...state.qty, [action.productId]: variants } }
    }
    case 'selectVariant':
      return { ...state, activeVariant: { ...state.activeVariant, [action.productId]: action.variantId } }
    case 'toggleStep':
      return {
        ...state,
        openSteps: state.openSteps.includes(action.stepId)
          ? state.openSteps.filter((id) => id !== action.stepId)
          : [...state.openSteps, action.stepId],
      }
    case 'nextStep': {
      const i = catalog.steps.findIndex((s) => s.id === action.stepId)
      const next = catalog.steps[i + 1]
      const openSteps = state.openSteps.filter((id) => id !== action.stepId)
      return { ...state, openSteps: next && !openSteps.includes(next.id) ? [...openSteps, next.id] : openSteps }
    }
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadSaved() ?? seedState())
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => {
    if (!justSaved) return
    const t = setTimeout(() => setJustSaved(false), 2500)
    return () => clearTimeout(t)
  }, [justSaved])

  const value = useMemo<Store>(() => {
    const qtyOf = (pid: string, vid: string) => state.qty[pid]?.[vid] ?? 0

    const lines: SystemLine[] = []
    for (const product of catalog.products) {
      const variants = product.variants ?? [undefined]
      for (const variant of variants) {
        const qty = qtyOf(product.id, variant?.id ?? DEFAULT_VARIANT)
        if (qty <= 0) continue
        lines.push({
          key: `${product.id}:${variant?.id ?? DEFAULT_VARIANT}`,
          product,
          variant,
          qty,
          total: +(product.price * qty).toFixed(2),
          compareTotal: product.compareAtPrice ? +(product.compareAtPrice * qty).toFixed(2) : undefined,
          locked: isLocked(product),
        })
      }
    }

    const total = +lines.reduce((s, l) => s + l.total, 0).toFixed(2)
    const original = +lines.reduce((s, l) => s + (l.compareTotal ?? l.total), 0).toFixed(2)
    const monthly = +(total * catalog.review.financing.monthlyFactor).toFixed(2)

    return {
      state,
      qtyOf,
      setQty: (productId, variantId, qty) => dispatch({ type: 'setQty', productId, variantId, qty }),
      selectVariant: (productId, variantId) => dispatch({ type: 'selectVariant', productId, variantId }),
      toggleStep: (stepId) => dispatch({ type: 'toggleStep', stepId }),
      nextStep: (stepId) => dispatch({ type: 'nextStep', stepId }),
      selectedCount: (stepId) =>
        catalog.products.filter(
          (p) => p.stepId === stepId && Object.values(state.qty[p.id] ?? {}).some((n) => n > 0),
        ).length,
      lines,
      totals: { total, original, savings: +(original - total).toFixed(2), monthly },
      save: () => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
          setJustSaved(true)
        } catch {
          // storage unavailable (private mode or quota): nothing to persist to
        }
      },
      justSaved,
    }
  }, [state, justSaved])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
