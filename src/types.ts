export interface Variant {
  id: string
  label: string
  swatch: string
}

export interface Product {
  id: string
  stepId: string
  category: string
  title: string
  reviewName?: string
  reviewIcon?: string
  highlightWord?: string
  description: string
  learnMoreUrl: string
  image: string
  badge?: string
  price: number
  compareAtPrice?: number
  priceSuffix?: string
  required?: boolean
  maxQty?: number
  defaultVariant?: string
  variants?: Variant[]
}

export interface Step {
  id: string
  title: string
  icon: string
}

export interface Catalog {
  title: string
  review: {
    title: string
    description: string
    categories: { id: string; label: string }[]
    shipping: { label: string; icon: string; compareAtPrice: number }
    financing: { monthlyFactor: number; prefix: string }
    guarantee: { badge: string; title: string; text: string }
  }
  steps: Step[]
  products: Product[]
  seed: { qty: Qty; openSteps: string[] }
}

/** qty[productId][variantId]; products without variants use DEFAULT_VARIANT. */
export type Qty = Record<string, Record<string, number>>

export interface BuilderState {
  qty: Qty
  /** Variant currently shown/edited on each product card. */
  activeVariant: Record<string, string>
  openSteps: string[]
}

export interface SystemLine {
  key: string
  product: Product
  variant?: Variant
  qty: number
  total: number
  compareTotal?: number
  locked: boolean
}
