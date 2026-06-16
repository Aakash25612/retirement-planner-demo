import { useMemo } from 'react'
import {
  calculateRequiredReturn,
  formatCurrency,
  formatPercent,
  runProjection,
} from '../lib/projections'
import BalanceChart from './BalanceChart'

export default function ResultsPanel({ inputs, scenarios }) {
  const required = useMemo(() => calculateRequiredReturn(inputs, scenarios), [inputs, scenarios])
  const atExpected = useMemo(() => runProjection(inputs, inputs.expectedReturn, scenarios), [inputs, scenarios])
  const atRequired = useMemo(
    () => (required.feasible ? runProjection(inputs, required.rate, scenarios) : null),
    [inputs, scenarios, required],
  )

  return (
    <div className="results-panel">
      <section className="results-hero">
        <div className="result-card primary">
          <span className="result-label">Required rate of return</span>
          {required.feasible ? (
            <>
              <strong className="result-value">{formatPercent(required.rate)}</strong>
              <p>Minimum annual return needed to fund spending through age {inputs.lifeExpectancy} and leave {formatCurrency(inputs.desiredLegacy)} legacy.</p>
            </>
          ) : (
            <>
              <strong className="result-value warn">Not achievable</strong>
              <p>Even at 25% return, the plan cannot meet goals. Consider reducing spending, increasing contributions, or delaying retirement.</p>
            </>
          )}
        </div>

        <div className="result-stats">
          <div className="stat">
            <span>At {formatPercent(inputs.expectedReturn)} expected return</span>
            <strong className={atExpected.depletionAge ? 'warn' : 'ok'}>
              {atExpected.depletionAge
                ? `Runs out at age ${atExpected.depletionAge}`
                : formatCurrency(atExpected.endingBalance)}
            </strong>
            <small>{atExpected.depletionAge ? 'Ending balance' : 'Ending balance at life expectancy'}</small>
          </div>
          <div className="stat">
            <span>Retirement age</span>
            <strong>{atExpected.retirementAge}</strong>
            <small>Contributions stop, withdrawals begin</small>
          </div>
          {inputs.homeHealthcareCost > 0 && (
            <div className="stat">
              <span>Home healthcare starts</span>
              <strong>Age {inputs.homeHealthcareAge}</strong>
              <small>{formatCurrency(inputs.homeHealthcareCost)}/yr at {formatPercent(inputs.homeHealthcareInflation)} inflation</small>
            </div>
          )}
        </div>
      </section>

      <section className="chart-section">
        <div className="chart-header">
          <h2>Portfolio projection</h2>
          <div className="chart-tabs">
            <span className="tab active">At {formatPercent(inputs.expectedReturn)} return</span>
            {required.feasible && atRequired && (
              <span className="tab muted">Required: {formatPercent(required.rate)}</span>
            )}
          </div>
        </div>
        <BalanceChart
          data={atExpected.data}
          retirementAge={atExpected.retirementAge}
          depletionAge={atExpected.depletionAge}
          lifeExpectancy={inputs.lifeExpectancy}
        />
      </section>

      {required.feasible && atRequired && (
        <section className="chart-section secondary-chart">
          <div className="chart-header">
            <h2>At required return ({formatPercent(required.rate)})</h2>
          </div>
          <BalanceChart
            data={atRequired.data}
            retirementAge={atRequired.retirementAge}
            depletionAge={atRequired.depletionAge}
            lifeExpectancy={inputs.lifeExpectancy}
          />
        </section>
      )}

      <section className="table-section">
        <h2>Year-by-year detail</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Age</th>
                <th>Return</th>
                <th>Balance</th>
                <th>Phase</th>
              </tr>
            </thead>
            <tbody>
              {atExpected.data
                .filter((_, i) => i % 2 === 0 || i === atExpected.data.length - 1)
                .map((row) => (
                  <tr key={row.age} className={row.isScenarioYear ? 'scenario-row' : ''}>
                    <td>{row.age}</td>
                    <td className={row.effectiveReturn < 0 ? 'neg' : ''}>
                      {formatPercent(row.effectiveReturn)}
                      {row.isScenarioYear && ' *'}
                    </td>
                    <td className={row.balance <= 0 ? 'warn' : ''}>{formatCurrency(row.balance)}</td>
                    <td>{row.isRetired ? 'Retirement' : 'Accumulation'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">* Scenario year with overridden market return</p>
      </section>
    </div>
  )
}
