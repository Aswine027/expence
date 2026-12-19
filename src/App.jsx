import { useState } from 'react';
import {
  Home,
  PieChart,
  History,
  Target,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  SlidersHorizontal,
  Camera,
} from 'lucide-react';
import { useExpenseStore } from './hooks/useExpenseStore';
import {
  formatOrdinalDay,
  getCycleInfo,
  getCycleKey,
  getTodayISO,
  shiftMonthKey,
} from './utils/formatters';
import { downloadMonthlyPDFReport } from './utils/pdfReport';
import OverviewTab from './components/OverviewTab';
import AnalyticsTab from './components/AnalyticsTab';
import HistoryTab from './components/HistoryTab';
import BudgetsTab from './components/BudgetsTab';
import TransactionSheet from './components/TransactionSheet';
import IncomeBalanceSheet from './components/IncomeBalanceSheet';
import SettingsSheet from './components/SettingsSheet';

const NAV_ITEMS = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'analytics', label: 'Stats', icon: PieChart },
  { id: 'history', label: 'History', icon: History },
  { id: 'budgets', label: 'Budgets', icon: Target },
];

export default function App() {
  const {
    transactions,
    categoryBudgets,
    monthlyLimit,
    salaryDay,
    goals,
    profileName,
    profilePhoto,
    theme,
    toggleTheme,
    setMonthlyLimit,
    setSalaryDay,
    getMonthlyIncomeForCycle,
    setMonthlyIncome,
    setProfileName,
    setProfilePhoto,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateCategoryBudget,
    addGoal,
    contributeToGoal,
    deleteGoal,
    clearAllData,
    exportCSV,
  } = useExpenseStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getCycleKey(getTodayISO(), salaryDay)
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [quickCatId, setQuickCatId] = useState(null);

  const [incomeSheetOpen, setIncomeSheetOpen] = useState(false);
  const [incomeSheetMode, setIncomeSheetMode] = useState('monthly');

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const monthTransactions = transactions.filter(
    (t) => getCycleKey(t.date, salaryDay) === selectedMonth
  );
  const currentMonthlyIncome = getMonthlyIncomeForCycle(selectedMonth);
  const dailyIncomeTotal = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const monthExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const openNewTransaction = (categoryId = null) => {
    setEditingTx(null);
    setQuickCatId(categoryId);
    setSheetOpen(true);
  };

  const openEditTransaction = (tx) => {
    setEditingTx(tx);
    setQuickCatId(null);
    setSheetOpen(true);
  };

  const handleSaveTransaction = (txData) => {
    if (txData.id) {
      updateTransaction(txData.id, txData);
      showToast('Transaction updated');
    } else {
      addTransaction(txData);
      showToast(txData.type === 'income' ? 'Income added' : 'Expense recorded');
    }
  };

  const handleDeleteTransaction = (id) => {
    deleteTransaction(id);
    showToast('Transaction deleted');
  };

  const handleChangeSalaryDay = (newDay) => {
    setSalaryDay(newDay);
    setSelectedMonth(getCycleKey(getTodayISO(), newDay));
    showToast(`Cycle resets on the ${formatOrdinalDay(newDay)} of every month`);
  };

  const handleEditBalance = (targetBalance) => {
    const currentBalance = currentMonthlyIncome + dailyIncomeTotal - monthExpense;
    const diff = targetBalance - currentBalance;
    if (Math.abs(diff) < 0.01) return;

    if (diff > 0) {
      addTransaction({
        type: 'income',
        amount: diff,
        title: 'Daily Income (Balance Edit)',
        category: 'freelance',
        paymentMethod: 'Cash',
        date: getTodayISO(),
        note: 'Balance updated via Daily Income',
      });
    } else {
      const decrease = Math.abs(diff);
      if (currentMonthlyIncome >= decrease) {
        setMonthlyIncome(selectedMonth, currentMonthlyIncome - decrease, false);
      } else {
        addTransaction({
          type: 'expense',
          amount: decrease,
          title: 'Balance Adjustment',
          category: 'other',
          paymentMethod: 'Cash',
          date: getTodayISO(),
          note: 'Balance reduced via Edit Balance',
        });
      }
    }
    showToast('Balance updated');
  };

  const handleDownloadPDF = () => {
    downloadMonthlyPDFReport({
      selectedMonth,
      salaryDay,
      profileName,
      transactions,
      monthlyIncome: currentMonthlyIncome,
      monthlyLimit,
    });
    showToast(`Downloaded ${cycleInfo.shortLabel} PDF`);
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-app)] flex justify-center">
      {/* Mobile Shell */}
      <div className="w-full max-w-[430px] min-h-dvh bg-[var(--bg-shell)] sm:border-x sm:border-[var(--border-subtle)] sm:shadow-2xl relative flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 pt-safe px-4 py-3 bg-[var(--bg-shell)]/85 backdrop-blur-xl border-b border-[var(--border-subtle)]">
          <div className="flex items-center justify-between gap-2">
            {/* Brand / Profile Avatar */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Change profile photo and settings"
              className="flex items-center gap-2 text-left active:scale-95 transition-transform min-w-0"
            >
              <div className="relative w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-extrabold text-[18px] shadow-md shadow-emerald-500/25 overflow-hidden ring-2 ring-emerald-500/25 shrink-0">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={`${profileName} profile`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  '₹'
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[var(--bg-shell)] flex items-center justify-center">
                  <Camera className="w-2.5 h-2.5 text-emerald-500" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[14.5px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none truncate">
                  {profileName}
                </p>
                <p className="text-[10px] font-medium text-[var(--text-secondary)] mt-0.5 truncate">
                  Personal Tracker
                </p>
              </div>
            </button>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Cycle Pill Switcher */}
              <div className="flex items-center rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] px-1 py-1">
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                  aria-label="Previous cycle"
                  className="w-5 h-6 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10.5px] font-bold text-[var(--text-primary)] px-1 min-w-[74px] text-center whitespace-nowrap">
                  {cycleInfo.shortLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                  aria-label="Next cycle"
                  className="w-5 h-6 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark or light theme"
                className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center active:scale-90 transition-transform"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>

              {/* Settings */}
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open settings"
                className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center active:scale-90 transition-transform"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-4 pt-4 pb-28">
          {activeTab === 'overview' && (
            <OverviewTab
              transactions={transactions}
              selectedMonth={selectedMonth}
              salaryDay={salaryDay}
              monthlyLimit={monthlyLimit}
              monthlyIncome={currentMonthlyIncome}
              onOpenMonthlyIncome={() => {
                setIncomeSheetMode('monthly');
                setIncomeSheetOpen(true);
              }}
              onOpenDailyIncome={() => {
                setIncomeSheetMode('daily');
                setIncomeSheetOpen(true);
              }}
              onDownloadPDF={handleDownloadPDF}
              onQuickAddCategory={(catId) => openNewTransaction(catId)}
              onSelectTransaction={openEditTransaction}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              transactions={transactions}
              selectedMonth={selectedMonth}
              salaryDay={salaryDay}
              getMonthlyIncomeForCycle={getMonthlyIncomeForCycle}
              onDownloadPDF={handleDownloadPDF}
            />
          )}

          {activeTab === 'history' && (
            <HistoryTab
              transactions={transactions}
              selectedMonth={selectedMonth}
              salaryDay={salaryDay}
              onSelectTransaction={openEditTransaction}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsTab
              transactions={transactions}
              selectedMonth={selectedMonth}
              salaryDay={salaryDay}
              monthlyLimit={monthlyLimit}
              categoryBudgets={categoryBudgets}
              goals={goals}
              onSetMonthlyLimit={(val) => {
                setMonthlyLimit(val);
                showToast('Monthly cap updated');
              }}
              onUpdateCategoryBudget={(catId, val) => {
                updateCategoryBudget(catId, val);
                showToast('Category budget saved');
              }}
              onAddGoal={(goal) => {
                addGoal(goal);
                showToast('Savings goal added');
              }}
              onContributeGoal={(id, amt) => {
                contributeToGoal(id, amt);
                showToast(`Added ₹${amt} to goal`);
              }}
              onDeleteGoal={(id) => {
                deleteGoal(id);
                showToast('Goal removed');
              }}
            />
          )}
        </main>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12.5px] font-bold shadow-xl animate-pop-in">
            {toast}
          </div>
        )}

        {/* Floating Bottom Navigation Bar */}
        <nav
          aria-label="Bottom Navigation"
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-[406px] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="relative grid grid-cols-5 items-center h-16 px-2 rounded-3xl bg-[var(--bg-card)]/90 backdrop-blur-xl border border-[var(--border-subtle)] shadow-2xl shadow-black/20">
            {NAV_ITEMS.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-colors ${
                    active
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="text-[10.5px] font-bold">{item.label}</span>
                </button>
              );
            })}

            {/* Center Floating Action Button */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => openNewTransaction(null)}
                aria-label="Add transaction"
                className="-mt-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/35 flex items-center justify-center active:scale-90 transition-transform ring-4 ring-[var(--bg-shell)]"
              >
                <Plus className="w-7 h-7" strokeWidth={2.6} />
              </button>
            </div>

            {NAV_ITEMS.slice(2).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-colors ${
                    active
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="text-[10.5px] font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Modals / Sheets */}
        <TransactionSheet
          isOpen={sheetOpen}
          onClose={() => setSheetOpen(false)}
          onSave={handleSaveTransaction}
          onDelete={handleDeleteTransaction}
          initialTransaction={editingTx}
          initialCategory={quickCatId}
        />

        <IncomeBalanceSheet
          isOpen={incomeSheetOpen}
          initialMode={incomeSheetMode}
          onClose={() => setIncomeSheetOpen(false)}
          selectedMonth={selectedMonth}
          salaryDay={salaryDay}
          currentMonthlyIncome={currentMonthlyIncome}
          dailyIncomeTotal={dailyIncomeTotal}
          monthExpense={monthExpense}
          onSaveMonthlyIncome={(cycleKey, amount, repeatMonthly) => {
            setMonthlyIncome(cycleKey, amount, repeatMonthly);
            showToast(
              repeatMonthly
                ? `Monthly salary saved (auto-credits every ${formatOrdinalDay(salaryDay)})`
                : 'Cycle salary updated'
            );
          }}
          onChangeSalaryDay={handleChangeSalaryDay}
          onAddDailyIncome={(tx) => {
            addTransaction(tx);
            showToast('Daily income added');
          }}
          onEditBalance={handleEditBalance}
        />

        <SettingsSheet
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          theme={theme}
          onToggleTheme={toggleTheme}
          salaryDay={salaryDay}
          onChangeSalaryDay={handleChangeSalaryDay}
          profileName={profileName}
          onUpdateProfileName={(name) => {
            setProfileName(name);
            showToast('Display name updated');
          }}
          profilePhoto={profilePhoto}
          onUpdateProfilePhoto={(photo) => {
            setProfilePhoto(photo);
            showToast(photo ? 'Profile photo updated' : 'Profile photo removed');
          }}
          onDownloadPDF={handleDownloadPDF}
          onExportCSV={() => {
            exportCSV();
            showToast('CSV exported');
          }}
          onClearAll={() => {
            clearAllData();
            showToast('All data cleared');
          }}
          transactionCount={transactions.length}
        />
      </div>
    </div>
  );
}
