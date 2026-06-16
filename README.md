# RetirePlan — Retirement Planning Calculator (Frontend Demo)

Frontend-only retirement planning prototype for CFPs. Calculates the **required rate of return** on investments to fund retirement spending through life expectancy, with support for market crash scenarios and home healthcare costs.

Built to mirror the client input spreadsheet structure from the project spec.

## Features

### Client Inputs (matches Excel spec)
- Client 1 & 2 ages and retirement ages
- Life expectancy
- Current investment assets
- Annual contributions until retirement
- Annual spending need (today's dollars)
- Expense inflation rate
- Desired legacy amount
- Expected portfolio return & tax drag

### Market Scenarios
- Add custom return overrides for specific future years
- Default examples: −20% in year 5, −30% in year 20
- Scenario years marked on the projection chart

### Home Healthcare
- Annual cost input (today's dollars)
- Starts at a configurable age (default: 80)
- Separate inflation rate (default: 4%)

### Results
- **Required rate of return** — minimum annual return to meet goals
- Comparison at your expected return rate
- **Portfolio balance chart** — ending balance over time
- **Depletion age** — shows if/when funds run out
- Year-by-year detail table

## Default Example (from spec)

| Input | Value |
|-------|-------|
| Client 1 age | 56 |
| Client 2 age | 54 |
| Retirement age | 65 |
| Life expectancy | 95 |
| Investment assets | $1,000,000 |
| Annual contribution | $30,000 |
| Annual spending | $120,000 |
| Expense inflation | 3% |
| Expected return | 6% |

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

```bash
npm run build
npm run preview
```

## Production Roadmap

This demo uses client-side deterministic projections. A production build would add:

- Excel/VBA logic parity validation
- Historical market return libraries
- Monte Carlo simulation
- PDF report export for client meetings

## Tech

- React 19 + Vite
- Pure JavaScript projection engine (no backend)
- SVG balance chart

## Disclaimer

Illustrative tool only — not financial advice.

## License

Private — demo prototype for retirement planning software proposal.
