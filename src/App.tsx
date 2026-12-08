import { catalog } from './catalog'
import { ReviewPanel } from './components/ReviewPanel'
import { StepSection } from './components/StepSection'
import { StoreProvider } from './store'

export default function App() {
  return (
    <StoreProvider>
      <main className="page">
        <h1 className="page__title">{catalog.title}</h1>
        <div className="layout">
          <div className="builder">
            {catalog.steps.map((step, i) => (
              <StepSection key={step.id} step={step} index={i} />
            ))}
          </div>
          <ReviewPanel />
        </div>
      </main>
    </StoreProvider>
  )
}
