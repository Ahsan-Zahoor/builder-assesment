import { useEffect } from 'react'
import { formatPrice } from '../catalog'
import { useStore } from '../storeContext'

/** Checkout has no destination in this prototype: show a simple confirmation. */
export function CheckoutModal({ onClose }: { onClose: () => void }) {
  const { lines, totals } = useStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const items = lines.reduce((n, l) => n + l.qty, 0)

  return (
    <div className="modal" role="presentation" onClick={onClose}>
      <div className="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="checkout-title">Thanks for building your system!</h2>
        <p>
          This is a prototype, so there is no real checkout. Your bundle of {items} item{items === 1 ? '' : 's'} would
          total <strong>{formatPrice(totals.total)}</strong>.
        </p>
        <button type="button" className="checkout" autoFocus onClick={onClose}>Back to my system</button>
      </div>
    </div>
  )
}
