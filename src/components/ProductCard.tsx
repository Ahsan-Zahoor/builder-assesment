import { asset, defaultVariantId, formatPrice, isLocked, maxQtyOf, DEFAULT_VARIANT } from '../catalog'
import { useStore } from '../storeContext'
import type { Product } from '../types'
import { QtyStepper } from './QtyStepper'
import { VariantChips } from './VariantChips'

export function ProductCard({ product }: { product: Product }) {
  const { state, qtyOf, setQty, selectVariant } = useStore()
  const activeId = state.activeVariant[product.id] ?? defaultVariantId(product)
  const variantKey = product.variants ? activeId : DEFAULT_VARIANT
  const totalQty = Object.values(state.qty[product.id] ?? {}).reduce((a, b) => a + b, 0)
  const suffix = product.priceSuffix ?? ''

  return (
    <article className={`card${totalQty > 0 ? ' is-selected' : ''}`}>
      <div className="card__media">
        {product.badge && <span className="badge">{product.badge}</span>}
        <img src={asset(product.image)} alt={product.title} loading="lazy" />
      </div>

      <div className="card__body">
        <div className="card__text">
          <h3 className="card__title">{product.title}</h3>
          <p className="card__desc">
            {product.description}{' '}
            <a href={product.learnMoreUrl} target="_blank" rel="noreferrer">Learn More</a>
          </p>
        </div>

        {product.variants && (
          <VariantChips
            variants={product.variants}
            activeId={activeId}
            productTitle={product.title}
            onSelect={(id) => selectVariant(product.id, id)}
          />
        )}

        <div className="card__footer">
          <QtyStepper
            value={qtyOf(product.id, variantKey)}
            max={maxQtyOf(product)}
            disabled={isLocked(product)}
            label={product.title}
            onChange={(n) => setQty(product.id, variantKey, n)}
          />
          <div className="card__price">
            {product.compareAtPrice !== undefined && (
              <s className="card__compare">{formatPrice(product.compareAtPrice)}{suffix}</s>
            )}
            <span>{product.price === 0 ? 'FREE' : `${formatPrice(product.price)}${suffix}`}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
