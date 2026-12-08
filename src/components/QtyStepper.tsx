import { MinusIcon, PlusIcon } from './Icons'

interface Props {
  value: number
  onChange: (next: number) => void
  max: number
  /** Locks both buttons (e.g. required products). */
  disabled?: boolean
  label: string
  size?: 'card' | 'review'
}

export function QtyStepper({ value, onChange, max, disabled, label, size = 'card' }: Props) {
  return (
    <div className={`stepper stepper--${size}${disabled ? ' is-locked' : ''}`} role="group" aria-label={`${label} quantity`}>
      <button
        type="button"
        className="stepper__btn stepper__btn--minus"
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= 0}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </button>
      <span className="stepper__value" aria-live="polite">{value}</span>
      <button
        type="button"
        className="stepper__btn stepper__btn--plus"
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
