import { useState } from 'react';
import {
  X,
  Sun,
  Moon,
  Download,
  FileDown,
  Trash2,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

export default function SettingsSheet({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  onDownloadPDF,
  onExportCSV,
  onClearAll,
  transactionCount,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-[var(--bg-shell)] border-t sm:border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-3xl p-5 pb-safe animate-sheet-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-400/30 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-bold text-[var(--text-primary)]">
            App Settings & Data
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--bg-card-elevated)] text-[var(--text-secondary)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Theme */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </div>
              <div className="text-left">
                <p className="text-[14px] font-bold text-[var(--text-primary)]">
                  Appearance
                </p>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  {theme === 'dark' ? 'Dark Fintech Mode' : 'Crisp Light Mode'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--bg-card-elevated)] text-[var(--text-primary)]">
              Switch
            </span>
          </button>

          {/* Download Monthly PDF Report */}
          <button
            type="button"
            onClick={() => {
              onDownloadPDF();
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                <FileDown className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[14px] font-bold text-[var(--text-primary)]">
                  Download Monthly PDF Report
                </p>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Summary, category breakdown & transactions
                </p>
              </div>
            </div>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={() => {
              onExportCSV();
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[14px] font-bold text-[var(--text-primary)]">
                  Export to CSV
                </p>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Download {transactionCount} records for Excel / Sheets
                </p>
              </div>
            </div>
          </button>

          {/* Clear All */}
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-[14px] font-bold text-rose-500">
                    Clear All Local Data
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    Start fresh with ₹0 balance
                  </p>
                </div>
              </div>
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-rose-500">
                Delete all transactions & goals?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] text-[12px] font-semibold text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-[12px] font-bold"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}

          {/* PWA Tip */}
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[12.5px] font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <span>Offline Ready · Local Storage</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              </p>
              <p className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                All your data stays 100% private in your phone browser. On mobile, use
                &ldquo;Add to Home Screen&rdquo; for a full-screen app experience.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
