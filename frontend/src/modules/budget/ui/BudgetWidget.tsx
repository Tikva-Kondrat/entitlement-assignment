const formatMoney = (amount: number) =>
  `$${amount.toLocaleString('en-US', {maximumFractionDigits: 0})}`;

const BudgetWidget = () => {
  const participants = 4;
  const sharedPoolTotal = 1200;
  const sharePerPerson = Math.round(sharedPoolTotal / participants);
  const personalExpenses = 180;
  const sharedContribution = 420;
  const totalCost = sharePerPerson + personalExpenses;
  const balance = sharedContribution - sharePerPerson;
  const balanceLabel = balance >= 0 ? 'You are owed' : 'You owe';
  const balanceTone = balance >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50';

  const summaryItems = [
    {
      label: 'Total event cost',
      value: formatMoney(totalCost),
      helper: 'Share in group budget + personal spend.',
    },
    {
      label: 'Your shared contribution',
      value: formatMoney(sharedContribution),
      helper: 'Supply list total + manual additions.',
    },
    {
      label: 'Personal expenses',
      value: formatMoney(personalExpenses),
      helper: 'Expenses only for you.',
    },
    {
      label: 'Share per person',
      value: formatMoney(sharePerPerson),
      helper: `${formatMoney(sharedPoolTotal)} / ${participants} participants.`,
    },
  ];

  const sharedExpenses = [
    {id: 'shared-1', date: 'Jan 12', item: 'Venue rental', payer: 'Alex', amount: 480, note: 'Paid on card'},
    {id: 'shared-2', date: 'Jan 12', item: 'Food order', payer: 'You', amount: 320, note: 'Catering'},
    {id: 'shared-3', date: 'Jan 13', item: 'Decor', payer: 'Nina', amount: 250, note: 'Local shop'},
    {id: 'shared-4', date: 'Jan 14', item: 'Transport', payer: 'You', amount: 150, note: 'Van rental'},
  ];

  const personalExpenseRows = [
    {id: 'personal-1', date: 'Jan 12', item: 'Taxi', amount: 60, note: 'Late ride'},
    {id: 'personal-2', date: 'Jan 13', item: 'Snacks', amount: 40, note: 'Extra drinks'},
    {id: 'personal-3', date: 'Jan 14', item: 'Photo prints', amount: 80, note: 'Keepsakes'},
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Budget widget</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Event budget overview</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Two sections for summary and adjustments, followed by detailed tables for shared and personal spending.
        </p>
      </header>

      <section aria-labelledby="budget-summary" className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="budget-summary" className="text-lg font-semibold text-slate-900">
            Section I. Overview
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Totals</span>
        </div>

        <dl className="grid gap-4 md:grid-cols-2">
          {summaryItems.map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 p-4">
              <dt className="text-sm text-slate-500">{item.label}</dt>
              <dd className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</dd>
              <p className="mt-1 text-xs text-slate-500">{item.helper}</p>
            </div>
          ))}
          <div className="rounded-xl border border-slate-200 p-4 md:col-span-2">
            <dt className="text-sm text-slate-500">Shared budget balance</dt>
            <dd className="mt-2 flex flex-wrap items-center gap-3 text-2xl font-semibold text-slate-900">
              {formatMoney(Math.abs(balance))}
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${balanceTone}`}>
                {balanceLabel}
              </span>
            </dd>
            <p className="mt-1 text-xs text-slate-500">
              Difference between your shared contribution and the per-person share.
            </p>
          </div>
        </dl>
      </section>

      <section aria-labelledby="budget-actions" className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="budget-actions" className="text-lg font-semibold text-slate-900">
            Section II. Adjustments
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</span>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21c0-3.314-3.582-6-8-6s-8 2.686-8 6" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                +1
              </span>
            </div>
            <div className="min-w-[200px] flex-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Person coefficient
              </label>
              <input
                type="number"
                step="0.25"
                defaultValue="1"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                aria-label="Person coefficient input"
              />
            </div>
            <button
              type="button"
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Apply
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Add</span>
              <span className="text-base font-semibold text-slate-900">Shared expense</span>
              <span className="text-xs text-slate-500">Add a group purchase or service.</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Add</span>
              <span className="text-base font-semibold text-slate-900">Personal expense</span>
              <span className="text-xs text-slate-500">Only for your private costs.</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
              <span className="text-base font-semibold text-slate-900">Mark as paid</span>
              <span className="text-xs text-slate-500">Record that a person settled up.</span>
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="budget-details">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="budget-details" className="text-lg font-semibold text-slate-900">
            Section III. Expense details
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tables</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200">
            <div className="border-b border-slate-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-900">Shared expenses</h3>
              <p className="text-xs text-slate-500">All items paid for the group.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <caption className="sr-only">Shared expense details</caption>
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Item</th>
                    <th className="px-4 py-2">Paid by</th>
                    <th className="px-4 py-2 text-right">Amount</th>
                    <th className="px-4 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {sharedExpenses.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3">{row.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.item}</td>
                      <td className="px-4 py-3">{row.payer}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(row.amount)}</td>
                      <td className="px-4 py-3 text-slate-500">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200">
            <div className="border-b border-slate-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-900">Personal expenses</h3>
              <p className="text-xs text-slate-500">Items only for you.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <caption className="sr-only">Personal expense details</caption>
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Item</th>
                    <th className="px-4 py-2 text-right">Amount</th>
                    <th className="px-4 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {personalExpenseRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3">{row.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.item}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(row.amount)}</td>
                      <td className="px-4 py-3 text-slate-500">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
};

export default BudgetWidget;
