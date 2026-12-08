import raw from './data/products.json'
import type { Catalog, Product } from './types'

export const catalog = raw as Catalog
export const DEFAULT_VARIANT = 'default'
export const MAX_QTY = 10

export const productsById = new Map<string, Product>(catalog.products.map((p) => [p.id, p]))

export const productsByStep = (stepId: string) =>
  catalog.products.filter((p) => p.stepId === stepId)

export const defaultVariantId = (p: Product) =>
  p.variants ? (p.defaultVariant ?? p.variants[0].id) : DEFAULT_VARIANT

export const isLocked = (p: Product) => Boolean(p.required)
export const maxQtyOf = (p: Product) => p.maxQty ?? MAX_QTY

/** Resolve a public asset path against Vite's base URL. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const formatPrice = (n: number) => `$${n.toFixed(2)}`
