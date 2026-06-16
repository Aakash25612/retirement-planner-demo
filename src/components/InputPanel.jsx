import { Plus, Trash2 } from 'lucide-react'

function Field({ label, value, onChange, type = 'number', step, min, max, prefix, suffix, note, optional }) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {optional && <em>Optional</em>}
      </span>
      <div className="field-input-wrap">
        {prefix && <span className="field-affix">{prefix}</span>}
        <input
          type={type}
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        />
        {suffix && <span className="field-affix">{suffix}</span>}
      </div>
      {note && <span className="field-note">{note}</span>}
    </label>
  )
}

export default function InputPanel({ inputs, setInputs, scenarios, setScenarios }) {
  const set = (key) => (val) => setInputs((prev) => ({ ...prev, [key]: val }))

  const addScenario = () => {
    setScenarios((prev) => [
      ...prev,
      { id: crypto.randomUUID(), yearOffset: 10, returnOverride: -15, label: 'Custom scenario' },
    ])
  }

  const updateScenario = (id, key, val) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: val } : s)))
  }

  const removeScenario = (id) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="input-panel">
      <section className="panel-section">
        <h2>Client inputs</h2>
        <div className="field-grid">
          <Field label="Client 1 current age" value={inputs.client1Age} onChange={set('client1Age')} suffix="years" note="User input" min={18} max={100} />
          <Field label="Client 2 current age" value={inputs.client2Age} onChange={set('client2Age')} suffix="years" note="Optional" optional min={18} max={100} />
          <Field label="Client 1 retirement age" value={inputs.client1RetirementAge} onChange={set('client1RetirementAge')} suffix="years" note="User input" min={50} max={80} />
          <Field label="Client 2 retirement age" value={inputs.client2RetirementAge} onChange={set('client2RetirementAge')} suffix="years" note="Optional" optional min={50} max={80} />
          <Field label="Life expectancy" value={inputs.lifeExpectancy} onChange={set('lifeExpectancy')} suffix="age" note="Use longer of couple" min={70} max={110} />
        </div>
      </section>

      <section className="panel-section">
        <h2>Financial assumptions</h2>
        <div className="field-grid">
          <Field label="Current investment assets" value={inputs.currentAssets} onChange={set('currentAssets')} prefix="$" note="Total investable assets" min={0} step={10000} />
          <Field label="Annual contribution until retirement" value={inputs.annualContribution} onChange={set('annualContribution')} prefix="$" suffix="/yr" note="Stops at retirement" min={0} step={1000} />
          <Field label="Current annual spending need" value={inputs.annualSpending} onChange={set('annualSpending')} prefix="$" suffix="/yr" note="Today's dollars" min={0} step={1000} />
          <Field label="Expense inflation rate" value={inputs.expenseInflation} onChange={set('expenseInflation')} suffix="%" note="User assumption" min={0} max={15} step={0.25} />
          <Field label="Desired legacy amount" value={inputs.desiredLegacy} onChange={set('desiredLegacy')} prefix="$" note="Ending target value" min={0} step={10000} />
          <Field label="Current portfolio expected return" value={inputs.expectedReturn} onChange={set('expectedReturn')} suffix="%" note="For comparison" min={-10} max={20} step={0.25} />
          <Field label="Tax rate / drag" value={inputs.taxDrag} onChange={set('taxDrag')} suffix="%" note="Optional simplification" min={0} max={50} step={0.5} />
        </div>
      </section>

      <section className="panel-section">
        <h2>Home healthcare</h2>
        <div className="field-grid">
          <Field label="Annual home healthcare cost" value={inputs.homeHealthcareCost} onChange={set('homeHealthcareCost')} prefix="$" note="Today's dollars" min={0} step={5000} />
          <Field label="Needed starting at age" value={inputs.homeHealthcareAge} onChange={set('homeHealthcareAge')} suffix="years" note="e.g. 80" min={65} max={100} />
          <Field label="Healthcare inflation rate" value={inputs.homeHealthcareInflation} onChange={set('homeHealthcareInflation')} suffix="%" note="Separate from general inflation" min={0} max={15} step={0.25} />
        </div>
      </section>

      <section className="panel-section">
        <div className="section-head">
          <h2>Market scenarios</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={addScenario}>
            <Plus size={14} /> Add scenario
          </button>
        </div>
        <p className="section-desc">Override portfolio return in a specific future year (e.g. −20% crash in 5 years).</p>
        <div className="scenario-list">
          {scenarios.map((s) => (
            <div key={s.id} className="scenario-row">
              <label>
                Year
                <input
                  type="number"
                  value={s.yearOffset}
                  min={1}
                  max={50}
                  onChange={(e) => updateScenario(s.id, 'yearOffset', Number(e.target.value))}
                />
              </label>
              <label>
                Return override
                <div className="field-input-wrap">
                  <input
                    type="number"
                    value={s.returnOverride}
                    step={1}
                    onChange={(e) => updateScenario(s.id, 'returnOverride', Number(e.target.value))}
                  />
                  <span className="field-affix">%</span>
                </div>
              </label>
              <label className="scenario-label-field">
                Label
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) => updateScenario(s.id, 'label', e.target.value)}
                />
              </label>
              <button type="button" className="icon-btn" onClick={() => removeScenario(s.id)} aria-label="Remove scenario">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {scenarios.length === 0 && <p className="empty-hint">No scenarios added. Projection uses expected return each year.</p>}
        </div>
      </section>
    </div>
  )
}
