import { useMemo, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { ALL_CATEGORIES, getCategoryById } from '../data/categories';
import {
  formatDateGroupLabel,
  formatINR,
  getCycleInfo,
  getCycleKey,
} from '../utils/formatters';
import TransactionItem from './TransactionItem';

export default function HistoryTab({
  transactions,
  selectedMonth,
  salaryDay = 5,
  onSelectTransaction,
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'expense' | 'income'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [scopeMonthOnly, setScopeMonthOnly] = useState(true);

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (scopeMonthOnly && getCycleKey(t.date, salaryDay) !== selectedMonth)
          return false;
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (q) {
          const cat = getCategoryById(t.category);
          const hay = `${t.title || ''} ${t.note || ''} ${cat.label} ${
            t.paymentMethod || ''
          }`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [
    transactions,
    scopeMonthOnly,
    selectedMonth,
    salaryDay,
    typeFilter,
    categoryFilter,
    query,
  ]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((tx) => {
      const key = tx.date || 'Unknown';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(tx);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const totalNet = filtered.reduce(
    (sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount),
    0
  );

  return (
    <div className="space-y-4 animate-pop-in">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search food, UPI, rent, salary..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)] placeholder:text-slate-400/60 focus:outline-none focus:border-emerald-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="w-7 h-7 rounded-full bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Type + Scope Filters */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'expense', label: 'Expenses' },
            { id: 'income', label: 'Income' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all ${
                typeFilter === tab.id
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setScopeMonthOnly((v) => !v)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all ${
            scopeMonthOnly
              ? 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-500 dark:text-indigo-400'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>{scopeMonthOnly ? cycleInfo.shortLabel : 'All Cycles'}</span>
        </button>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold shrink-0 transition-all ${
            categoryFilter === 'all'
              ? 'bg-[var(--text-primary)] text-[var(--bg-shell)]'
              : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          All Categories
        </button>
        {ALL_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(active ? 'all' : cat.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold shrink-0 transition-all ${
                active
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {cat.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Summary Bar */}
      <div className="flex items-center justify-between px-1 text-[12px] text-[var(--text-secondary)]">
        <span>
          {filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'}
        </span>
        <span className="font-mono-num font-bold text-[var(--text-primary)]">
          Net: {totalNet >= 0 ? '+' : '-'}
          {formatINR(Math.abs(totalNet))}
        </span>
      </div>

      {/* Grouped List */}
      {grouped.length === 0 ? (
        <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-8 text-center">
          <p className="text-[14px] font-bold text-[var(--text-primary)]">
            No matching transactions
          </p>
          <p className="text-[12px] text-[var(--text-secondary)] mt-1">
            Try switching to "All Months" or clearing your filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([dateStr, items]) => {
            const dayExpense = items
              .filter((i) => i.type === 'expense')
              .reduce((s, i) => s + i.amount, 0);
            const dayIncome = items
              .filter((i) => i.type === 'income')
              .reduce((s, i) => s + i.amount, 0);

            return (
              <div key={dateStr}>
                <div className="flex items-center justify-between px-1 mb-2">
                  <span className="text-[12px] font-bold text-[var(--text-secondary)]">
                    {formatDateGroupLabel(dateStr)}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] font-mono-num font-semibold">
                    {dayIncome > 0 && (
                      <span className="text-emerald-500">+{formatINR(dayIncome)}</span>
                    )}
                    {dayExpense > 0 && (
                      <span className="text-[var(--text-secondary)]">
                        -{formatINR(dayExpense)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {items.map((tx) => (
                    <TransactionItem
                      key={tx.id}
                      transaction={tx}
                      onSelect={onSelectTransaction}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
