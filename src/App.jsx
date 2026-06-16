import { useState } from 'react'
import { Calculator } from 'lucide-react'
import InputPanel from './components/InputPanel'
import ResultsPanel from './components/ResultsPanel'
import { defaultInputs, defaultScenarios } from './lib/projections'

export default function App() {
  const [inputs, setInputs] = useState(defaultInputs)
  const [scenarios, setScenarios] = useState(defaultScenarios)

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <Calculator size={22} />
            <div>
              <strong>RetirePlan</strong>
              <span>Required return calculator</span>
            </div>
          </div>
          <p className="header-note">Frontend demo · CFP retirement planning tool</p>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <InputPanel inputs={inputs} setInputs={setInputs} scenarios={scenarios} setScenarios={setScenarios} />
        </aside>
        <div className="content">
          <ResultsPanel inputs={inputs} scenarios={scenarios} />
        </div>
      </div>

      <footer className="footer">
        <p>
          Illustrative only — not financial advice. Production version would integrate Excel/VBA logic, historical
          market return libraries, and Monte Carlo simulation.
        </p>
      </footer>
    </div>
  )
}
