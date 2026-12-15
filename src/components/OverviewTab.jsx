import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Sparkles,
  ChevronRight,
  Wallet,
  PlusCircle,
  FileDown,
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../data/categories';
import {
  formatINR,
  formatOrdinalDay,
  getCycleInfo,
  getCycleKey,
} from '../utils/formatters';
import TransactionItem from './TransactionItem';

const QUICK_CATEGORIES = ['food', 'groceries', 'transport', 'bills', 'shopping'];

export default function OverviewTab({
  transactions,
  selectedMonth,
  salaryDay = 5,
  monthlyLimit,
  monthlyIncome = 0,
  onOpenMonthlyIncome,
  onOpenDailyIncome,
  onDownloadPDF,
  onQuickAddCategory,
  onSelectTransaction,
  onNavigateTab,
}) {
  const [hideBalance, setHideBalance] = useState(false);

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const cycleTransactions = transactions.filter(
    (t) => getCycleKey(t.date, salaryDay) === selectedMonth
  );

  const dailyIncomeTotal = cycleTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = monthlyIncome + dailyIncomeTotal;

  const monthExpense = cycleTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const remainingBalance = totalIncome - monthExpense;
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - monthExpense) / totalIncome) * 100)
      : 0;

  const limitPct =
    monthlyLimit > 0
      ? Math.min(100, Math.round((monthExpense / monthlyLimit) * 100))
      : 0;
  const remainingBudget = monthlyLimit - monthExpense;
  const dailySafe =
    remainingBudget > 0 ? Math.round(remainingBudget / cycleInfo.daysLeft) : 0;

  const recentTransactions = [...cycleTransactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);

  const quickCats = EXPENSE_CATEGORIES.filter((c) => QUICK_CATEGORIES.includes(c.id));

  const mask = (val) => (hideBalance ? '₹ •••••' : val);

  return (
    <div className="space-y-5 animate-pop-in">
      {/* Hero Fintech Balance Card */}
      <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-[#0F172A] via-[#132238] to-[#0B2E26] text-white shadow-xl shadow-slate-950/20 border border-white/10">
        <div className="absolute -top-14 -right-12 w-40 h-40 rounded-full bg-emerald-500/25 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-14 -left-10 w-36 h-36 rounded-full bg-teal-400/15 blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[12px] font-medium text-slate-300 block">
                Available Balance · {cycleInfo.shortLabel}
              </span>
              <span className="text-[10px] text-emerald-300/80 font-medium">
                Resets every {formatOrdinalDay(salaryDay)} of month
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onDownloadPDF}
                title="Download Monthly PDF Report"
                className="flex items-center gap-1 px-2.5 h-8 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-semibold transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-emerald-300" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                aria-label={hideBalance ? 'Show amounts' : 'Hide amounts'}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
            <h1 className="font-mono-num text-[32px] leading-tight font-bold tracking-tight">
              {mask(formatINR(remainingBalance))}
            </h1>
            {totalIncome > 0 && (
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  savingsRate >= 0
                    ? 'bg-emerald-400/20 text-emerald-300'
                    : 'bg-rose-400/20 text-rose-300'
                }`}
              >
                {savingsRate >= 0 ? `${savingsRate}% left` : 'Over income'}
              </span>
            )}
          </div>

          {/* Income vs Expense pills */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-emerald-300 text-[11px] font-semibold">
                <div className="w-5 h-5 rounded-full bg-emerald-400/20 flex items-center justify-center">
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                </div>
                <span>Total Income</span>
              </div>
              <p className="font-mono-num text-[16px] font-bold mt-1.5">
                {mask(formatINR(totalIncome))}
              </p>
              <p className="text-[10px] text-slate-300/80 mt-0.5 truncate">
                Salary {mask(formatINR(monthlyIncome))} · Daily {mask(formatINR(dailyIncomeTotal))}
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-rose-300 text-[11px] font-semibold">
                <div className="w-5 h-5 rounded-full bg-rose-400/20 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
                <span>Expenses Spent</span>
              </div>
              <p className="font-mono-num text-[16px] font-bold mt-1.5">
                {mask(formatINR(monthExpense))}
              </p>
              <p className="text-[10px] text-slate-300/80 mt-0.5">
                Refreshes on {formatOrdinalDay(salaryDay)}
              </p>
            </div>
          </div>

          {/* Monthly Income & Daily Income Actions */}
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              type="button"
              onClick={onOpenMonthlyIncome}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-[12px] font-bold text-emerald-200 active:scale-95 transition-all"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{monthlyIncome > 0 ? 'Edit Monthly Salary' : '+ Monthly Salary'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDailyIncome}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-[12px] font-bold text-white active:scale-95 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5 text-teal-300" />
              <span>Daily Income</span>
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Spending Limit Card */}
      <button
        type="button"
        onClick={() => onNavigateTab('budgets')}
        className="w-full text-left rounded-2xl p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-emerald-500/30 active:scale-[0.99] transition-all"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[13px] font-bold text-[var(--text-primary)]">
                Cycle Spend Limit
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {monthlyLimit <= 0
                  ? 'Tap to set your monthly budget cap'
                  : remainingBudget >= 0
                  ? `${formatINR(remainingBudget)} left · ~${formatINR(dailySafe)}/day`
                  : `Exceeded by ${formatINR(Math.abs(remainingBudget))}`}
              </p>
            </div>
          </div>
          <span
            className={`font-mono-num text-[13px] font-bold ${
              monthlyLimit <= 0
                ? 'text-[var(--text-secondary)]'
                : limitPct >= 100
                ? 'text-rose-500'
                : limitPct >= 80
                ? 'text-amber-500'
                : 'text-emerald-500'
            }`}
          >
            {monthlyLimit <= 0 ? 'Not set' : `${limitPct}%`}
          </span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[var(--bg-card-elevated)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              limitPct >= 100
                ? 'bg-rose-500'
                : limitPct >= 80
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
            }`}
            style={{ width: `${limitPct}%` }}
          />
        </div>
      </button>

      {/* Quick Add Strip */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <h2 className="text-[13px] font-bold text-[var(--text-primary)]">
              Quick Log Expense
            </h2>
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">1-tap add</span>
        </div>

        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {quickCats.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onQuickAddCategory(cat.id)}
                className="flex flex-col items-center gap-1.5 min-w-[68px] py-2.5 px-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-emerald-500/40 active:scale-95 transition-all shrink-0"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${cat.bgClass}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                  {cat.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-3 px-0.5">
          <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
            Recent Activity
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="flex items-center gap-0.5 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 active:opacity-75"
          >
            <span>See all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 text-center">
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">
              No transactions in {cycleInfo.shortLabel}
            </p>
            <p className="text-[12px] text-[var(--text-secondary)] mt-1">
              Set your Monthly Salary above or tap + below to log an expense.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onSelect={onSelectTransaction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
