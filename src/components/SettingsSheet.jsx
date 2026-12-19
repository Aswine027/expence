import { useEffect, useRef, useState } from 'react';
import {
  X,
  Sun,
  Moon,
  Download,
  FileDown,
  Trash2,
  Smartphone,
  CheckCircle2,
  Camera,
  CalendarClock,
  Check,
  User,
} from 'lucide-react';
import { compressProfileImage } from '../utils/imageHelpers';
import { formatOrdinalDay } from '../utils/formatters';

export default function SettingsSheet({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  salaryDay = 5,
  onChangeSalaryDay,
  profileName = 'Aswin',
  onUpdateProfileName,
  profilePhoto,
  onUpdateProfilePhoto,
  onDownloadPDF,
  onExportCSV,
  onClearAll,
  transactionCount,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [nameDraft, setNameDraft] = useState(profileName);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setNameDraft(profileName);
      setPhotoError('');
    }
  }, [isOpen, profileName]);

  if (!isOpen) return null;

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    onUpdateProfileName?.(trimmed);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUrl = await compressProfileImage(file);
      onUpdateProfilePhoto(dataUrl);
    } catch (err) {
      setPhotoError(err.message || 'Could not process image');
    } finally {
      e.target.value = '';
    }
  };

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

        <div className="space-y-3 max-h-[75dvh] overflow-y-auto no-scrollbar">
          {/* Profile Photo & Name */}
          <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 ring-2 ring-emerald-500/30 bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-extrabold text-xl">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    '₹'
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[var(--text-primary)] truncate">
                    {profileName} — Profile
                  </p>
                  <p className="text-[11.5px] text-[var(--text-secondary)]">
                    {profilePhoto ? 'Saved on device' : 'Upload from gallery or camera'}
                  </p>
                  {photoError && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{photoError}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[12px] font-bold active:scale-95 transition-transform"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{profilePhoto ? 'Change' : 'Add'}</span>
                </button>
                {profilePhoto && (
                  <button
                    type="button"
                    onClick={() => onUpdateProfilePhoto(null)}
                    aria-label="Remove profile photo"
                    className="p-2 rounded-xl bg-rose-500/10 text-rose-500 active:scale-95 transition-transform"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Customize Display Name */}
            <form
              onSubmit={handleSaveName}
              className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)]"
            >
              <div className="relative flex-1">
                <User className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  maxLength={24}
                  placeholder="Enter display name"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[13px] font-semibold text-[var(--text-primary)] placeholder:text-slate-400/60 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={!nameDraft.trim() || nameDraft.trim() === profileName}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 text-white text-[12px] font-bold disabled:opacity-40 active:scale-95 transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </form>
          </div>

          {/* Salary Cycle Reset Day */}
          <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[14px] font-bold text-[var(--text-primary)]">
                  Salary Reset Day
                </p>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Expenses refresh on the {formatOrdinalDay(salaryDay)}
                </p>
              </div>
            </div>
            <select
              value={salaryDay}
              onChange={(e) => onChangeSalaryDay?.(Number(e.target.value))}
              aria-label="Salary cycle reset day"
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[12.5px] font-bold text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {formatOrdinalDay(d)}
                </option>
              ))}
            </select>
          </div>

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
