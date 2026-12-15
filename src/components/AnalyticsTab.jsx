import { useState } from 'react';
import { Flame, CalendarDays, Smartphone, PieChart, FileDown } from 'lucide-react';
import { EXPENSE_CATEGORIES, getCategoryById } from '../data/categories';
import {
  formatCompactINR,
  formatINR,
  getCycleInfo,
  getCycleKey,
  getLastNMonthKeys,
} from '../utils/formatters';

export default function AnalyticsTab({
  transactions,
  selectedMonth,
  salaryDay = 5,
  getMonthlyIncomeForCycle,
  onDownloadPDF,
}) {
  const [activeCategoryId, setActiveCategoryId] = useState(null);

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const monthExpenses = transactions.filter(
    (t) => t.type === 'expense' && getCycleKey(t.date, salaryDay) === selectedMonth
  );

  const totalExpense = monthExpenses.reduce((s, t) => s + t.amount, 0);

  // Category totals sorted descending
  const categoryTotalsMap = {};
  monthExpenses.forEach((t) => {
    categoryTotalsMap[t.category] = (categoryTotalsMap[t.category] || 0) + t.amount;
  });

  const breakdown = EXPENSE_CATEGORIES.map((cat) => {
    const amount = categoryTotalsMap[cat.id] || 0;
    const pct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
    return { ...cat, amount, pct };
  })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const selectedSlice =
    breakdown.find((b) => b.id === activeCategoryId) || breakdown[0] || null;

  // SVG Donut math
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  // 6-Month Cashflow trend
  const last6Months = getLastNMonthKeys(6, selectedMonth);
  const monthlySeries = last6Months.map((mk) => {
    const items = transactions.filter((t) => getCycleKey(t.date, salaryDay) === mk);
    const txInc = items
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const baseInc = getMonthlyIncomeForCycle ? getMonthlyIncomeForCycle(mk) : 0;
    const inc = txInc + baseInc;
    const exp = items
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const [yy, mm] = mk.split('-').map(Number);
    const label = new Date(yy, mm - 1, 1).toLocaleDateString('en-IN', {
      month: 'short',
    });
    return { mk, label, income: inc, expense: exp };
  });

  const maxMonthlyVal = Math.max(
    1000,
    ...monthlySeries.flatMap((m) => [m.income, m.expense])
  );

  // Payment method distribution
  const pmMap = {};
  monthExpenses.forEach((t) => {
    const pm = t.paymentMethod || 'UPI';
    pmMap[pm] = (pmMap[pm] || 0) + t.amount;
  });
  const paymentBreakdown = Object.entries(pmMap)
    .map(([method, amount]) => ({
      method,
      amount,
      pct: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Insights
  const daysCount = cycleInfo.daysInCycle;
  const dailyAvg = totalExpense > 0 ? Math.round(totalExpense / daysCount) : 0;
  const topExpenseTx = [...monthExpenses].sort((a, b) => b.amount - a.amount)[0];

  return (
    <div className="space-y-5 animate-pop-in">
      {/* Category Donut Card */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
              Expense Breakdown
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {cycleInfo.shortLabel} · Tap slice to inspect
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownloadPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[12px] font-bold active:scale-95 transition-transform"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>PDF Report</span>
            </button>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <PieChart className="w-4 h-4" />
            </div>
          </div>
        </div>

        {breakdown.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[13px] font-medium text-[var(--text-secondary)]">
              No expenses logged for {cycleInfo.shortLabel} yet.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center justify-center my-2">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="var(--bg-card-elevated)"
                    strokeWidth="18"
                  />
                  {breakdown.map((slice) => {
                    const dashLength = (slice.pct / 100) * circumference;
                    const gap = breakdown.length > 1 ? 3 : 0;
                    const strokeDasharray = `${Math.max(0, dashLength - gap)} ${circumference}`;
                    const strokeDashoffset = -cumulativeOffset;
                    cumulativeOffset += dashLength;

                    const isSelected = selectedSlice?.id === slice.id;

                    return (
                      <circle
                        key={slice.id}
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={isSelected ? 22 : 17}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="cursor-pointer transition-all duration-300"
                        onClick={() => setActiveCategoryId(slice.id)}
                      />
                    );
                  })}
                </svg>

                {/* Center readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] truncate max-w-[100px]">
                    {selectedSlice ? selectedSlice.shortLabel : 'Total'}
                  </span>
                  <span className="font-mono-num text-[17px] font-bold text-[var(--text-primary)] mt-0.5">
                    {formatCompactINR(selectedSlice ? selectedSlice.amount : totalExpense)}
                  </span>
                  {selectedSlice && (
                    <span
                      className="text-[11px] font-bold mt-0.5"
                      style={{ color: selectedSlice.color }}
                    >
                      {Math.round(selectedSlice.pct)}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Category Legend List */}
            <div className="space-y-2 mt-4">
              {breakdown.map((item) => {
                const Icon = item.icon;
                const isSelected = selectedSlice?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCategoryId(item.id)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition-all text-left ${
                      isSelected
                        ? 'bg-[var(--bg-card-elevated)] ring-1 ring-emerald-500/30'
                        : 'hover:bg-[var(--bg-card-elevated)]/50'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.bgClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[13px] font-semibold">
                        <span className="text-[var(--text-primary)] truncate">
                          {item.label}
                        </span>
                        <span className="font-mono-num text-[var(--text-primary)]">
                          {formatINR(item.amount)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="h-1.5 flex-1 rounded-full bg-[var(--bg-shell)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(4, item.pct)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] w-8 text-right">
                          {Math.round(item.pct)}%
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Quick Insights Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
            <span>Daily Avg Spend</span>
          </div>
          <p className="font-mono-num text-[18px] font-bold text-[var(--text-primary)] mt-1.5">
            {formatINR(dailyAvg)}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            Across {daysCount} days
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            <span>Biggest Spend</span>
          </div>
          <p className="font-mono-num text-[18px] font-bold text-[var(--text-primary)] mt-1.5">
            {topExpenseTx ? formatINR(topExpenseTx.amount) : '₹0'}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
            {topExpenseTx
              ? topExpenseTx.title || getCategoryById(topExpenseTx.category).shortLabel
              : 'No expenses'}
          </p>
        </div>
      </div>

      {/* 6-Month Cashflow Trend */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
              6-Month Cashflow
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Income vs Expense trend
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              In
            </span>
            <span className="flex items-center gap-1 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              Out
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 items-end h-36 pt-4">
          {monthlySeries.map((m) => {
            const incH = Math.round((m.income / maxMonthlyVal) * 100);
            const expH = Math.round((m.expense / maxMonthlyVal) * 100);
            const isCurrent = m.mk === selectedMonth;
            return (
              <div key={m.mk} className="flex flex-col items-center h-full justify-end">
                <div className="flex items-end gap-1 h-24 w-full justify-center">
                  <div
                    className="w-2.5 rounded-t-md bg-emerald-500/85 transition-all duration-500"
                    style={{ height: `${Math.max(m.income > 0 ? 6 : 2, incH)}%` }}
                    title={`Income: ${formatINR(m.income)}`}
                  />
                  <div
                    className="w-2.5 rounded-t-md bg-rose-500/85 transition-all duration-500"
                    style={{ height: `${Math.max(m.expense > 0 ? 6 : 2, expH)}%` }}
                    title={`Expense: ${formatINR(m.expense)}`}
                  />
                </div>
                <span
                  className={`text-[11px] mt-2 font-semibold ${
                    isCurrent
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Channels */}
      {paymentBreakdown.length > 0 && (
        <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
          <div className="flex items-center gap-2 mb-3">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
              Payment Methods
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {paymentBreakdown.map((pm) => (
              <div
                key={pm.method}
                className="rounded-2xl bg-[var(--bg-card-elevated)] p-3 border border-[var(--border-subtle)]"
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[var(--text-primary)]">{pm.method}</span>
                  <span className="text-[var(--text-secondary)] font-semibold">
                    {pm.pct}%
                  </span>
                </div>
                <p className="font-mono-num text-[14px] font-bold text-[var(--text-primary)] mt-1">
                  {formatINR(pm.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
