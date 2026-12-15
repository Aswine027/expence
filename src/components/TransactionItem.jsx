import { getCategoryById } from '../data/categories';
import { formatINR } from '../utils/formatters';

export default function TransactionItem({ transaction, onSelect }) {
  const category = getCategoryById(transaction.category);
  const Icon = category.icon;
  const isIncome = transaction.type === 'income';

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      className="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-emerald-500/30 active:scale-[0.985] transition-all text-left group"
    >
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${category.bgClass}`}
      >
        <Icon className="w-5 h-5" strokeWidth={2.1} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
            {transaction.title || category.label}
          </p>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 text-[12px] text-[var(--text-secondary)]">
          <span className="truncate">{category.shortLabel}</span>
          <span className="opacity-40">•</span>
          <span className="px-1.5 py-0.2 rounded-md bg-[var(--bg-card-elevated)] text-[10px] font-semibold tracking-wide uppercase">
            {transaction.paymentMethod || 'UPI'}
          </span>
          {transaction.note ? (
            <>
              <span className="opacity-40">•</span>
              <span className="truncate opacity-80">{transaction.note}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p
          className={`font-mono-num text-[14.5px] font-bold ${
            isIncome
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[var(--text-primary)]'
          }`}
        >
          {isIncome ? '+' : '-'}
          {formatINR(transaction.amount)}
        </p>
      </div>
    </button>
  );
}
