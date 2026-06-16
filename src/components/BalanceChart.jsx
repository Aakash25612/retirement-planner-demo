import { formatCurrency } from '../lib/projections'

export default function BalanceChart({ data, retirementAge, depletionAge, lifeExpectancy }) {
  if (!data?.length) return null

  const width = 720
  const height = 280
  const pad = { top: 24, right: 24, bottom: 40, left: 72 }
  const chartW = width - pad.left - pad.right
  const chartH = height - pad.top - pad.bottom

  const balances = data.map((d) => d.balance)
  const maxBalance = Math.max(...balances, 1)
  const minBalance = Math.min(0, ...balances)
  const range = maxBalance - minBalance || 1

  const x = (age) => pad.left + ((age - data[0].age) / (data[data.length - 1].age - data[0].age)) * chartW
  const y = (bal) => pad.top + chartH - ((bal - minBalance) / range) * chartH

  const points = data.map((d) => `${x(d.age)},${y(d.balance)}`).join(' ')
  const areaPoints = `${x(data[0].age)},${y(0)} ${points} ${x(data[data.length - 1].age)},${y(0)}`

  const yTicks = 5
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => minBalance + (range * i) / yTicks)

  const xStep = Math.ceil((data.length - 1) / 6)

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="balance-chart" role="img" aria-label="Portfolio balance over time">
        {/* Grid */}
        {yTickValues.map((v) => (
          <g key={v}>
            <line
              x1={pad.left}
              y1={y(v)}
              x2={width - pad.right}
              y2={y(v)}
              className="grid-line"
            />
            <text x={pad.left - 8} y={y(v) + 4} textAnchor="end" className="axis-label">
              {v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`}
            </text>
          </g>
        ))}

        {/* Zero line if negative territory */}
        {minBalance < 0 && (
          <line x1={pad.left} y1={y(0)} x2={width - pad.right} y2={y(0)} className="zero-line" />
        )}

        {/* Retirement marker */}
        {retirementAge >= data[0].age && retirementAge <= data[data.length - 1].age && (
          <g>
            <line x1={x(retirementAge)} y1={pad.top} x2={x(retirementAge)} y2={pad.top + chartH} className="retire-line" />
            <text x={x(retirementAge)} y={pad.top - 6} textAnchor="middle" className="marker-label">
              Retire
            </text>
          </g>
        )}

        {/* Depletion marker */}
        {depletionAge && (
          <g>
            <line x1={x(depletionAge)} y1={pad.top} x2={x(depletionAge)} y2={pad.top + chartH} className="deplete-line" />
            <text x={x(depletionAge)} y={pad.top - 6} textAnchor="middle" className="marker-label deplete">
              Depleted
            </text>
          </g>
        )}

        {/* Area fill */}
        <polygon points={areaPoints} className="chart-area" />

        {/* Line */}
        <polyline points={points} className="chart-line" fill="none" />

        {/* Scenario dots */}
        {data
          .filter((d) => d.isScenarioYear)
          .map((d) => (
            <circle key={d.age} cx={x(d.age)} cy={y(d.balance)} r={5} className="scenario-dot" />
          ))}

        {/* X axis labels */}
        {data
          .filter((_, i) => i % xStep === 0 || i === data.length - 1)
          .map((d) => (
            <text key={d.age} x={x(d.age)} y={height - 10} textAnchor="middle" className="axis-label">
              {d.age}
            </text>
          ))}

        <text x={width / 2} y={height - 0} textAnchor="middle" className="axis-title">
          Age
        </text>
      </svg>

      <div className="chart-legend">
        <span>
          <i className="dot blue" /> Portfolio balance
        </span>
        <span>
          <i className="dot orange" /> Scenario year
        </span>
        {depletionAge && (
          <span className="warn">
            Funds depleted at age {depletionAge}
          </span>
        )}
        {!depletionAge && (
          <span className="ok">
            Funds last through age {lifeExpectancy}
          </span>
        )}
      </div>
    </div>
  )
}
