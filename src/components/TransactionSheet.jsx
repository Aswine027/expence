import { useEffect, useState } from 'react';
import { Trash2, X, Check, Calendar, FileText } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../data/categories';
import { getTodayISO } from '../utils/formatters';

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2000];

export default function TransactionSheet({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialTransaction = null,
  initialCategory = null,
}) {
  const isEditing = Boolean(initialTransaction?.id);

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('food');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialTransaction) {
      setType(initialTransaction.type || 'expense');
      setAmount(String(initialTransaction.amount || ''));
      setTitle(initialTransaction.title || '');
      setCategory(initialTransaction.category || 'food');
      setPaymentMethod(initialTransaction.paymentMethod || 'UPI');
      setDate(initialTransaction.date || getTodayISO());
      setNote(initialTransaction.note || '');
    } else {
      setType('expense');
      setAmount('');
      setTitle('');
      setCategory(initialCategory || 'food');
      setPaymentMethod('UPI');
      setDate(getTodayISO());
      setNote('');
    }
  }, [isOpen, initialTransaction, initialCategory]);

  if (!isOpen) return null;

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const valid = (nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).some(
      (c) => c.id === category
    );
    if (!valid) {
      setCategory(nextType === 'expense' ? 'food' : 'salary');
    }
  };

  const handleQuickAddAmount = (delta) => {
    const current = Number(amount) || 0;
    setAmount(String(current + delta));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Enter a valid amount greater than ₹0');
      return;
    }

    const activeCat = categories.find((c) => c.id === category) || categories[0];

    onSave({
      ...(isEditing ? { id: initialTransaction.id } : {}),
      type,
      amount: numericAmount,
      title: title.trim() || activeCat.label,
      category: activeCat.id,
      paymentMethod,
      date: date || getTodayISO(),
      note: note.trim(),
    });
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
        {/* Drag handle */}
        <div className="w-10 h-1 bg-slate-400/30 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-bold text-[var(--text-primary)]">
            {isEditing ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <div className="flex items-center gap-2">
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  onDelete?.(initialTransaction.id);
                  onClose();
                }}
                aria-label="Delete transaction"
                className="w-9 h-9 rounded-full bg-rose-500/12 text-rose-500 flex items-center justify-center active:scale-90 transition-transform"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] flex items-center justify-center active:scale-90 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                type === 'income'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Income
            </button>
          </div>

          {/* Big Amount Input */}
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 text-center">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Amount (INR)
            </label>
            <div className="flex items-center justify-center gap-1 mt-1">
              <span
                className={`text-3xl font-bold ${
                  type === 'income' ? 'text-emerald-500' : 'text-rose-500'
                }`}
              >
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                autoFocus={!isEditing}
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-44 bg-transparent text-center font-mono-num text-4xl font-bold text-[var(--text-primary)] placeholder:text-slate-400/40 focus:outline-none"
              />
            </div>

            {/* Quick tap chips */}
            <div className="flex items-center justify-center gap-1.5 mt-3 flex-wrap">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAddAmount(val)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95 transition-all"
                >
                  +₹{val}
                </button>
              ))}
            </div>
            {error && <p className="text-xs text-rose-500 font-medium mt-2">{error}</p>}
          </div>

          {/* Title */}
          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
              Title / Merchant
            </label>
            <input
              type="text"
              placeholder={
                type === 'expense'
                  ? 'e.g., Swiggy Lunch, Petrol, Metro'
                  : 'e.g., Monthly Salary, Freelance'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)] placeholder:text-slate-400/60 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Category Grid */}
          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl border transition-all active:scale-95 ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/40'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${cat.bgClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate max-w-full">
                      {cat.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
                Paid Via
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {PAYMENT_METHODS.map((pm) => {
                  const PmIcon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex items-center justify-center gap-1 py-2 px-2 rounded-xl border text-[11px] font-semibold transition-all ${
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
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-2.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <div className="relative">
              <FileText className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Add a short note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[13px] text-[var(--text-primary)] placeholder:text-slate-400/60 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-[15px] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <Check className="w-5 h-5" />
            <span>{isEditing ? 'Update Transaction' : 'Save Transaction'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
