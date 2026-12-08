import { useState } from 'react'
import { asset, catalog, formatPrice, maxQtyOf } from '../catalog'
import { useStore } from '../storeContext'
import type { SystemLine } from '../types'
import { CheckoutModal } from './CheckoutModal'
import { QtyStepper } from './QtyStepper'

function lineName(line: SystemLine, siblings: SystemLine[]) {
  const { product, variant } = line
  const base = product.reviewName ?? product.title
  // Only label the colour when it would otherwise be ambiguous.
  const showVariant =
    variant && (variant.id !== (product.defaultVariant ?? product.variants?.[0].id) ||
      siblings.filter((l) => l.product.id === product.id).length > 1)
  const word = product.highlightWord
  return (
    <>
      {word && base.includes(word) ? (
        <>{base.replace(word, '')}<span className="review-line__accent">{word}</span></>
      ) : base}
      {showVariant && <span className="review-line__variant"> · {variant.label}</span>}
    </>
  )
}

function Prices({ line }: { line: SystemLine }) {
  const suffix = line.product.priceSuffix ?? ''
  return (
    <div className="review-line__price">
      {line.compareTotal !== undefined && line.compareTotal !== line.total && (
        <s>{formatPrice(line.compareTotal)}{suffix}</s>
      )}
      <strong>{line.total === 0 ? 'FREE' : `${formatPrice(line.total)}${suffix}`}</strong>
    </div>
  )
}

export function ReviewPanel() {
  const { lines, totals, setQty, save, justSaved } = useStore()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const { review } = catalog
  const empty = lines.length === 0

  return (
    <aside className="review" aria-label="Your security system">
      <div className="review__eyebrow">Review</div>
      <div className="review__inner">
        <div className="review__main">
          <header className="review__head">
            <h2>{review.title}</h2>
            <p>{review.description}</p>
          </header>

          {empty && <p className="review__empty">Nothing here yet. Pick products above to build your system.</p>}

          {review.categories.map((cat) => {
            const group = lines.filter((l) => l.product.category === cat.id)
            if (group.length === 0) return null
            return (
              <div className="review-group" key={cat.id}>
                <h3 className="review-group__label">{cat.label}</h3>
                <ul>
                  {group.map((line) => {
                    const p = line.product
                    const label = p.reviewName ?? p.title
                    return (
                      <li className="review-line" key={line.key}>
                        <img
                          className={`review-line__thumb${p.reviewIcon ? ' is-icon' : ''}`}
                          src={asset(p.reviewIcon ?? p.image)}
                          alt=""
                        />
                        <span className={`review-line__name${p.highlightWord ? ' is-brand' : ''}`}>
                          {lineName(line, lines)}
                        </span>
                        {maxQtyOf(p) > 1 && (
                          <QtyStepper
                            size="review"
                            value={line.qty}
                            max={maxQtyOf(p)}
                            disabled={line.locked}
                            label={line.variant ? `${label} ${line.variant.label}` : label}
                            onChange={(n) => setQty(p.id, line.variant?.id ?? 'default', n)}
                          />
                        )}
                        <Prices line={line} />
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}

          {!empty && (
            <div className="review-group review-group--shipping">
              <ul>
                <li className="review-line">
                  <span className="review-line__thumb is-icon">
                    <img src={asset(review.shipping.icon)} alt="" />
                  </span>
                  <span className="review-line__name">{review.shipping.label}</span>
                  <div className="review-line__price">
                    <s>{formatPrice(review.shipping.compareAtPrice)}</s>
                    <strong>FREE</strong>
                  </div>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="review__summary">
          <div className="guarantee">
            <img src={asset(review.guarantee.badge)} alt="100% Wyze satisfaction guarantee" width="131" height="131" />
            <div className="guarantee__text">
              <strong>{review.guarantee.title}</strong>
              <p>{review.guarantee.text}</p>
            </div>
          </div>

          <div className="totals">
            <span className="financing">{review.financing.prefix} {formatPrice(totals.monthly)}/mo</span>
            <div className="totals__prices">
              {totals.savings > 0 && <s>{formatPrice(totals.original)}</s>}
              <strong>{formatPrice(totals.total)}</strong>
            </div>
          </div>

          {totals.savings > 0 && (
            <p className="savings">
              Congrats! You’re saving {formatPrice(totals.savings)} on your security bundle!
            </p>
          )}

          <button type="button" className="checkout" disabled={empty} onClick={() => setCheckoutOpen(true)}>
            Checkout
          </button>
          <button type="button" className="save-link" onClick={save}>
            Save my system for later
          </button>
          <p className="save-status" role="status" aria-live="polite">
            {justSaved ? 'Your system has been saved on this device.' : ''}
          </p>
        </div>
      </div>

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </aside>
  )
}
