import { asset, catalog, productsByStep } from '../catalog'
import { useStore } from '../storeContext'
import type { Step } from '../types'
import { ChevronDown, ChevronUp } from './Icons'
import { ProductCard } from './ProductCard'

export function StepSection({ step, index }: { step: Step; index: number }) {
  const { state, toggleStep, nextStep, selectedCount } = useStore()
  const open = state.openSteps.includes(step.id)
  const count = selectedCount(step.id)
  const next = catalog.steps[index + 1]
  const panelId = `step-panel-${step.id}`

  return (
    <section className={`step${open ? ' is-open' : ''}`}>
      <p className="step__eyebrow">Step {index + 1} of {catalog.steps.length}</p>
      <h2 className="step__heading">
        <button
          type="button"
          className="step__head"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => toggleStep(step.id)}
        >
          <span className="step__title">
            <img src={asset(step.icon)} alt="" width="30" height="30" />
            <span className="step__name">{step.title}</span>
          </span>
          <span className="step__state">
            {count > 0 && <span className="step__count">{count} selected</span>}
            {open ? <ChevronUp /> : <ChevronDown />}
          </span>
        </button>
      </h2>

      {open && (
        <div className="step__panel" id={panelId}>
          <div className="cards">
            {productsByStep(step.id).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {next && (
            <button type="button" className="next-btn" onClick={() => nextStep(step.id)}>
              Next: {next.title}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
