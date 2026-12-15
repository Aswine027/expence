import { useState } from 'react';
import { Pencil, Plus, Target, Trash2, Check, X, ShieldCheck } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../data/categories';
import {
  formatINR,
  formatOrdinalDay,
  getCycleInfo,
  getCycleKey,
} from '../utils/formatters';

const GOAL_EMOJIS = ['🎯', '🛡️', '🏖️', '📱', '💻', '🚗', '🏠', '💍'];

export default function BudgetsTab({
  transactions,
  selectedMonth,
  salaryDay = 5,
  monthlyLimit,
  categoryBudgets,
  goals,
  onSetMonthlyLimit,
  onUpdateCategoryBudget,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) {
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitDraft, setLimitDraft] = useState(String(monthlyLimit));

  const [editingCatId, setEditingCatId] = useState(null);
  const [catBudgetDraft, setCatBudgetDraft] = useState('');

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🎯');

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const monthExpenses = transactions.filter(
    (t) => t.type === 'expense' && getCycleKey(t.date, salaryDay) === selectedMonth
  );
  const totalSpent = monthExpenses.reduce((s, t) => s + t.amount, 0);
  const overallPct =
    monthlyLimit > 0 ? Math.min(100, Math.round((totalSpent / monthlyLimit) * 100)) : 0;

  const spentByCat = {};
  monthExpenses.forEach((t) => {
    spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amount;
  });

  const saveOverallLimit = () => {
    const val = Number(limitDraft);
    if (val > 0) onSetMonthlyLimit(val);
    setEditingLimit(false);
  };

  const saveCategoryBudget = (catId) => {
    onUpdateCategoryBudget(catId, Number(catBudgetDraft) || 0);
    setEditingCatId(null);
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!goalTitle.trim() || !Number(goalTarget)) return;
    onAddGoal({
      title: goalTitle.trim(),
      target: Number(goalTarget),
      saved: 0,
      emoji: goalEmoji,
      color: '#10B981',
    });
    setGoalTitle('');
    setGoalTarget('');
    setShowGoalForm(false);
  };

  return (
    <div className="space-y-5 animate-pop-in">
      {/* Overall Monthly Cap */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
                Monthly Budget Cap
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {cycleInfo.shortLabel} · Resets every {formatOrdinalDay(salaryDay)}
              </p>
            </div>
          </div>

          {!editingLimit ? (
            <button
              type="button"
              onClick={() => {
                setLimitDraft(String(monthlyLimit));
                setEditingLimit(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg-card-elevated)] text-[12px] font-semibold text-[var(--text-primary)] active:scale-95 transition-transform"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{monthlyLimit > 0 ? 'Edit' : 'Set'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={limitDraft}
                onChange={(e) => setLimitDraft(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-xl bg-[var(--bg-card-elevated)] border border-emerald-500 text-[13px] font-mono-num font-bold text-[var(--text-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={saveOverallLimit}
                className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between text-[13px] mb-2">
            <span className="font-mono-num font-bold text-[var(--text-primary)]">
              {formatINR(totalSpent)}{' '}
              <span className="font-sans font-normal text-[var(--text-secondary)]">
                {monthlyLimit > 0 ? `spent of ${formatINR(monthlyLimit)}` : 'spent · No cap set'}
              </span>
            </span>
            <span
              className={`font-mono-num font-bold ${
                overallPct >= 100
                  ? 'text-rose-500'
                  : overallPct >= 80
                  ? 'text-amber-500'
                  : 'text-emerald-500'
              }`}
            >
              {overallPct}%
            </span>
          </div>
          <div className="h-3 rounded-full bg-[var(--bg-card-elevated)] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overallPct >= 100
                  ? 'bg-rose-500'
                  : overallPct >= 80
                  ? 'bg-amber-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Budgets */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
              Category Limits
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Tap any category limit to adjust
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          {EXPENSE_CATEGORIES.filter((c) => c.id !== 'other').map((cat) => {
            const Icon = cat.icon;
            const limit = categoryBudgets[cat.id] || 0;
            const spent = spentByCat[cat.id] || 0;
            const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const isOver = limit > 0 && spent > limit;
            const isEditingThis = editingCatId === cat.id;

            return (
              <div
                key={cat.id}
                className="p-3 rounded-2xl bg-[var(--bg-card-elevated)]/60 border border-[var(--border-subtle)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${cat.bgClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[var(--text-primary)] truncate">
                        {cat.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] font-mono-num">
                        {formatINR(spent)} / {limit > 0 ? formatINR(limit) : 'No limit'}
                      </p>
                    </div>
                  </div>

                  {isEditingThis ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={catBudgetDraft}
                        onChange={(e) => setCatBudgetDraft(e.target.value)}
                        className="w-20 px-2 py-1 rounded-lg bg-[var(--bg-card)] border border-emerald-500 text-[12px] font-mono-num font-bold text-[var(--text-primary)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveCategoryBudget(cat.id)}
                        className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatBudgetDraft(String(limit));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        isOver
                          ? 'bg-rose-500/15 text-rose-500'
                          : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {limit > 0 ? (isOver ? 'Over!' : `${pct}%`) : 'Set'}
                    </button>
                  )}
                </div>

                {limit > 0 && (
                  <div className="h-1.5 rounded-full bg-[var(--bg-shell)] overflow-hidden mt-2.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver
                          ? 'bg-rose-500'
                          : pct >= 80
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Savings Goals */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-500" />
            <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
              Savings Goals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowGoalForm((v) => !v)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[12px] font-bold active:scale-95 transition-transform"
          >
            {showGoalForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showGoalForm ? 'Cancel' : 'New Goal'}</span>
          </button>
        </div>

        {showGoalForm && (
          <form
            onSubmit={handleCreateGoal}
            className="mb-4 p-3.5 rounded-2xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] space-y-3"
          >
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {GOAL_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setGoalEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center shrink-0 ${
                    goalEmoji === em
                      ? 'bg-emerald-500/20 ring-1 ring-emerald-500'
                      : 'bg-[var(--bg-card)]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Goal name (e.g., Bike Downpayment)"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
            />
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Target ₹"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[13px] font-mono-num text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-[13px] font-bold"
              >
                Create
              </button>
            </div>
          </form>
        )}

        {goals.length === 0 ? (
          <p className="text-[12px] text-[var(--text-secondary)] text-center py-4">
            No savings goals yet. Tap "New Goal" to start saving!
          </p>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
              const done = goal.saved >= goal.target;
              return (
                <div
                  key={goal.id}
                  className="p-3.5 rounded-2xl bg-[var(--bg-card-elevated)]/60 border border-[var(--border-subtle)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{goal.emoji}</span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[var(--text-primary)]">
                          {goal.title}
                        </p>
                        <p className="font-mono-num text-[11.5px] text-[var(--text-secondary)]">
                          {formatINR(goal.saved)} of {formatINR(goal.target)} ({pct}%)
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label="Delete goal"
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="h-2 rounded-full bg-[var(--bg-shell)] overflow-hidden mt-3">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        done ? 'bg-emerald-400' : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => onContributeGoal(goal.id, 500)}
                      className="flex-1 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[11.5px] font-bold text-[var(--text-primary)] active:scale-95 transition-transform"
                    >
                      + ₹500
                    </button>
                    <button
                      type="button"
                      onClick={() => onContributeGoal(goal.id, 2000)}
                      className="flex-1 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[11.5px] font-bold text-[var(--text-primary)] active:scale-95 transition-transform"
                    >
                      + ₹2,000
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
