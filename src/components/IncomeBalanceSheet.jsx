import { useEffect, useState } from 'react';
import { X, Check, Wallet, PlusCircle, Sliders, Calendar, Repeat } from 'lucide-react';
import { PAYMENT_METHODS } from '../data/categories';
import {
  formatINR,
  formatOrdinalDay,
  getCycleInfo,
  getTodayISO,
} from '../utils/formatters';

const MONTHLY_PRESETS = [20000, 35000, 50000, 75000];
const DAILY_QUICK_AMOUNTS = [200, 500, 1000, 2000];

export default function IncomeBalanceSheet({
  isOpen,
  initialMode = 'monthly', // 'monthly' | 'daily' | 'balance'
  onClose,
  selectedMonth,
  salaryDay = 5,
  currentMonthlyIncome,
  dailyIncomeTotal,
  monthExpense,
  onSaveMonthlyIncome,
  onChangeSalaryDay,
  onAddDailyIncome,
  onEditBalance,
}) {
  const [mode, setMode] = useState(initialMode);

  // Monthly Income state
  const [monthlyDraft, setMonthlyDraft] = useState('');
  const [repeatMonthly, setRepeatMonthly] = useState(true);
  const [salaryDayDraft, setSalaryDayDraft] = useState(salaryDay);

  // Daily Income state
  const [dailyAmount, setDailyAmount] = useState('');
  const [dailyTitle, setDailyTitle] = useState('');
  const [dailyMethod, setDailyMethod] = useState('UPI');
  const [dailyDate, setDailyDate] = useState(getTodayISO());

  // Direct Balance Edit state
  const [targetBalance, setTargetBalance] = useState('');
  const [error, setError] = useState('');

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);
  const currentBalance = currentMonthlyIncome + dailyIncomeTotal - monthExpense;

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setMonthlyDraft(currentMonthlyIncome > 0 ? String(currentMonthlyIncome) : '');
    setRepeatMonthly(true);
    setSalaryDayDraft(salaryDay);
    setDailyAmount('');
    setDailyTitle('');
    setDailyMethod('UPI');
    setDailyDate(getTodayISO());
    setTargetBalance(String(Math.round(currentBalance)));
    setError('');
  }, [isOpen, initialMode, currentMonthlyIncome, currentBalance, salaryDay]);

  if (!isOpen) return null;

  const previewMonthlyNum = Number(monthlyDraft) || 0;
  const previewMonthlyBalance = previewMonthlyNum + dailyIncomeTotal - monthExpense;

  const handleMonthlySubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(monthlyDraft);
    if (Number.isNaN(val) || val < 0) {
      setError('Enter a valid monthly salary amount (0 or higher)');
      return;
    }
    if (salaryDayDraft !== salaryDay) {
      onChangeSalaryDay?.(salaryDayDraft);
    }
    onSaveMonthlyIncome(selectedMonth, val, repeatMonthly);
    onClose();
  };

  const handleDailySubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(dailyAmount);
    if (!val || val <= 0) {
      setError('Enter a valid daily income greater than ₹0');
      return;
    }
    onAddDailyIncome({
      type: 'income',
      amount: val,
      title: dailyTitle.trim() || 'Daily Income',
      category: 'freelance',
      paymentMethod: dailyMethod,
      date: dailyDate || getTodayISO(),
      note: 'Daily income entry',
    });
    onClose();
  };

  const handleBalanceSubmit = (e) => {
    e.preventDefault();
    const nextBal = parseFloat(targetBalance);
    if (Number.isNaN(nextBal)) {
      setError('Enter a valid balance amount');
      return;
    }
    onEditBalance(nextBal);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-[var(--bg-shell)] border-t sm:border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-3xl p-5 pb-safe max-h-[92dvh] overflow-y-auto animate-sheet-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-400/30 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[17px] font-bold text-[var(--text-primary)]">
              Salary, Income & Balance
            </h2>
            <p className="text-[11.5px] text-[var(--text-secondary)]">
              {cycleInfo.shortLabel} · Balance:{' '}
              <span className="font-mono-num font-bold text-[var(--text-primary)]">
                {formatINR(currentBalance)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('monthly');
              setError('');
            }}
            className={`py-2 px-2 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1 transition-all ${
              mode === 'monthly'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Monthly</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('daily');
              setError('');
            }}
            className={`py-2 px-2 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1 transition-all ${
              mode === 'daily'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Daily Income</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('balance');
              setError('');
            }}
            className={`py-2 px-2 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1 transition-all ${
              mode === 'balance'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Edit Balance</span>
          </button>
        </div>

        {/* 1. Monthly Income Form */}
        {mode === 'monthly' && (
          <form onSubmit={handleMonthlySubmit} className="space-y-3.5">
            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 text-center">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Monthly Salary ({cycleInfo.shortLabel})
              </label>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <span className="text-3xl font-bold text-emerald-500">₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  autoFocus
                  placeholder="0"
                  value={monthlyDraft}
                  onChange={(e) => {
                    setMonthlyDraft(e.target.value);
                    setError('');
                  }}
                  className="w-44 bg-transparent text-center font-mono-num text-4xl font-bold text-[var(--text-primary)] placeholder:text-slate-400/40 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-center gap-1.5 mt-3 flex-wrap">
                {MONTHLY_PRESETS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setMonthlyDraft(String(val));
                      setError('');
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
                  >
                    {formatINR(val)}
                  </button>
                ))}
              </div>
              {error && <p className="text-xs text-rose-500 mt-2">{error}</p>}
            </div>

            {/* Salary Day & Repeat */}
            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-bold text-[var(--text-primary)]">
                    Salary Credit / Reset Day
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Expenses spent resets to ₹0 every {formatOrdinalDay(salaryDayDraft)}
                  </p>
                </div>
                <select
                  value={salaryDayDraft}
                  onChange={(e) => setSalaryDayDraft(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[12.5px] font-bold text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {formatOrdinalDay(d)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setRepeatMonthly((v) => !v)}
                className="w-full flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)] text-left"
              >
                <div className="flex items-center gap-2">
                  <Repeat className="w-4 h-4 text-emerald-500" />
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                    Auto-credit salary every month on {formatOrdinalDay(salaryDayDraft)}
                  </span>
                </div>
                <span
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                    repeatMonthly
                      ? 'bg-emerald-500 justify-end'
                      : 'bg-slate-400/30 justify-start'
                  }`}
                >
                  <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                </span>
              </button>
            </div>

            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 text-[12px] space-y-1.5">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Monthly Salary</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                  {formatINR(previewMonthlyNum)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>+ Daily Income Logged</span>
                <span className="font-mono-num font-semibold text-emerald-500">
                  +{formatINR(dailyIncomeTotal)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>- Expenses Spent</span>
                <span className="font-mono-num font-semibold text-rose-500">
                  -{formatINR(monthExpense)}
                </span>
              </div>
              <div className="pt-1.5 border-t border-[var(--border-subtle)] flex justify-between font-bold text-[13px] text-[var(--text-primary)]">
                <span>Remaining Balance</span>
                <span className="font-mono-num">{formatINR(previewMonthlyBalance)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-[15px] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Check className="w-5 h-5" />
              <span>Save Monthly Salary</span>
            </button>
          </form>
        )}

        {/* 2. Daily Income Form */}
        {mode === 'daily' && (
          <form onSubmit={handleDailySubmit} className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 text-center">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Add Daily Income (Adds to Balance)
              </label>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <span className="text-3xl font-bold text-emerald-500">₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  autoFocus
                  placeholder="0"
                  value={dailyAmount}
                  onChange={(e) => {
                    setDailyAmount(e.target.value);
                    setError('');
                  }}
                  className="w-44 bg-transparent text-center font-mono-num text-4xl font-bold text-[var(--text-primary)] placeholder:text-slate-400/40 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-center gap-1.5 mt-3 flex-wrap">
                {DAILY_QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDailyAmount(String((Number(dailyAmount) || 0) + val));
                      setError('');
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
                  >
                    +₹{val}
                  </button>
                ))}
              </div>
              {error && <p className="text-xs text-rose-500 mt-2">{error}</p>}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
                Source / Description
              </label>
              <input
                type="text"
                placeholder="e.g., Today's Sales, Freelance, Bonus"
                value={dailyTitle}
                onChange={(e) => setDailyTitle(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)] placeholder:text-slate-400/60 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
                  Received Via
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {PAYMENT_METHODS.map((pm) => {
                    const PmIcon = pm.icon;
                    const active = dailyMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setDailyMethod(pm.id)}
                        className={`flex items-center justify-center gap-1 py-2 px-2 rounded-xl border text-[11px] font-semibold ${
                          active
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                            : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <PmIcon className="w-3.5 h-3.5" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
                  Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={dailyDate}
                    onChange={(e) => setDailyDate(e.target.value)}
                    className="w-full pl-9 pr-2.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-[15px] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Check className="w-5 h-5" />
              <span>Add to Balance</span>
            </button>
          </form>
        )}

        {/* 3. Direct Balance Edit Form */}
        {mode === 'balance' && (
          <form onSubmit={handleBalanceSubmit} className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 text-center">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Set New Balance ({cycleInfo.shortLabel})
              </label>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <span className="text-3xl font-bold text-emerald-500">₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  autoFocus
                  placeholder="0"
                  value={targetBalance}
                  onChange={(e) => {
                    setTargetBalance(e.target.value);
                    setError('');
                  }}
                  className="w-44 bg-transparent text-center font-mono-num text-4xl font-bold text-[var(--text-primary)] placeholder:text-slate-400/40 focus:outline-none"
                />
              </div>
              <p className="text-[11.5px] text-[var(--text-secondary)] mt-2">
                Previous balance was{' '}
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                  {formatINR(currentBalance)}
                </span>
              </p>
              {error && <p className="text-xs text-rose-500 mt-2">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-[15px] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Check className="w-5 h-5" />
              <span>Update Balance</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
