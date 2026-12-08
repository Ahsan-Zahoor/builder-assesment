import { asset } from '../catalog'
import type { Variant } from '../types'

interface Props {
  variants: Variant[]
  activeId: string
  onSelect: (id: string) => void
  productTitle: string
}

export function VariantChips({ variants, activeId, onSelect, productTitle }: Props) {
  return (
    <div className="chips" role="radiogroup" aria-label={`${productTitle} color`}>
      {variants.map((v) => (
        <button
          key={v.id}
          type="button"
          role="radio"
          aria-checked={v.id === activeId}
          className={`chip${v.id === activeId ? ' is-active' : ''}`}
          onClick={() => onSelect(v.id)}
        >
          <img src={asset(v.swatch)} alt="" width="22" height="22" />
          <span>{v.label}</span>
        </button>
      ))}
    </div>
  )
}
