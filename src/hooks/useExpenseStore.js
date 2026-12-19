import { useEffect, useState } from 'react';
import { getTodayISO } from '../utils/formatters';

const STORAGE_KEYS = {
  transactions: 'rupeeflow_v2_transactions',
  budgets: 'rupeeflow_v2_budgets',
  monthlyLimit: 'rupeeflow_v2_monthly_limit',
  monthlyIncomes: 'rupeeflow_v2_monthly_incomes',
  recurringSalary: 'rupeeflow_v2_recurring_salary',
  salaryDay: 'rupeeflow_v2_salary_day',
  goals: 'rupeeflow_v2_goals',
  profileName: 'rupeeflow_v2_profile_name',
  profilePhoto: 'rupeeflow_v2_profile_photo',
  theme: 'rupeeflow_v1_theme',
};

const LEGACY_KEYS = [
  'rupeeflow_v1_transactions',
  'rupeeflow_v1_budgets',
  'rupeeflow_v1_monthly_limit',
  'rupeeflow_v1_goals',
];

function purgeLegacyDemoStorage() {
  try {
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore
  }
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function useExpenseStore() {
  useEffect(() => {
    purgeLegacyDemoStorage();
  }, []);

  const [transactions, setTransactions] = useState(() =>
    loadJSON(STORAGE_KEYS.transactions, [])
  );

  const [categoryBudgets, setCategoryBudgets] = useState(() =>
    loadJSON(STORAGE_KEYS.budgets, {})
  );

  const [monthlyLimit, setMonthlyLimit] = useState(() =>
    loadJSON(STORAGE_KEYS.monthlyLimit, 0)
  );

  const [monthlyIncomes, setMonthlyIncomes] = useState(() =>
    loadJSON(STORAGE_KEYS.monthlyIncomes, {})
  );

  const [recurringSalary, setRecurringSalary] = useState(() =>
    loadJSON(STORAGE_KEYS.recurringSalary, 0)
  );

  const [salaryDay, setSalaryDayState] = useState(() =>
    loadJSON(STORAGE_KEYS.salaryDay, 5)
  );

  const [goals, setGoals] = useState(() => loadJSON(STORAGE_KEYS.goals, []));

  const [profileName, setProfileNameState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.profileName) || 'Aswin';
    } catch {
      return 'Aswin';
    }
  });

  const [profilePhoto, setProfilePhoto] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.profilePhoto) || null;
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // ignore storage quota failures
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(categoryBudgets));
    } catch {
      // ignore
    }
  }, [categoryBudgets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.monthlyLimit, JSON.stringify(monthlyLimit));
    } catch {
      // ignore
    }
  }, [monthlyLimit]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.monthlyIncomes,
        JSON.stringify(monthlyIncomes)
      );
    } catch {
      // ignore
    }
  }, [monthlyIncomes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.recurringSalary,
        JSON.stringify(recurringSalary)
      );
    } catch {
      // ignore
    }
  }, [recurringSalary]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.salaryDay, JSON.stringify(salaryDay));
    } catch {
      // ignore
    }
  }, [salaryDay]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
    } catch {
      // ignore
    }
  }, [goals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profileName, profileName);
    } catch {
      // ignore
    }
    document.title = `${profileName} — Personal Expense Tracker`;
  }, [profileName]);

  useEffect(() => {
    try {
      if (profilePhoto) {
        localStorage.setItem(STORAGE_KEYS.profilePhoto, profilePhoto);
      } else {
        localStorage.removeItem(STORAGE_KEYS.profilePhoto);
      }
    } catch {
      // ignore
    }
  }, [profilePhoto]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', '#0B0F17');
    } else {
      root.classList.remove('dark');
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', '#F8FAFC');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const setProfileName = (name) => {
    const cleaned = String(name || '').trim();
    setProfileNameState(cleaned || 'Aswin');
  };

  const setSalaryDay = (day) => {
    const safeDay = Math.min(28, Math.max(1, Number(day) || 5));
    setSalaryDayState(safeDay);
  };

  const getMonthlyIncomeForCycle = (cycleKey) => {
    if (Object.prototype.hasOwnProperty.call(monthlyIncomes, cycleKey)) {
      return monthlyIncomes[cycleKey];
    }
    return recurringSalary || 0;
  };

  const setMonthlyIncome = (cycleKey, amount, repeatMonthly = true) => {
    const safeAmount = Math.max(0, Number(amount) || 0);
    if (repeatMonthly) {
      setRecurringSalary(safeAmount);
    }
    setMonthlyIncomes((prev) => ({
      ...prev,
      [cycleKey]: safeAmount,
    }));
  };

  const addTransaction = (tx) => {
    const newTx = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount: Number(tx.amount),
      date: tx.date || getTodayISO(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  };

  const updateTransaction = (id, updated) => {
    setTransactions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updated, amount: Number(updated.amount) } : item
      )
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const updateCategoryBudget = (categoryId, limit) => {
    setCategoryBudgets((prev) => ({
      ...prev,
      [categoryId]: Math.max(0, Number(limit) || 0),
    }));
  };

  const addGoal = (goal) => {
    setGoals((prev) => [
      ...prev,
      {
        id: `goal-${Date.now()}`,
        title: goal.title,
        target: Number(goal.target) || 10000,
        saved: Number(goal.saved) || 0,
        color: goal.color || '#10B981',
        emoji: goal.emoji || '🎯',
      },
    ]);
  };

  const contributeToGoal = (goalId, amount) => {
    const addAmt = Number(amount) || 0;
    if (addAmt <= 0) return;
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, saved: g.saved + addAmt } : g))
    );
  };

  const deleteGoal = (goalId) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const clearAllData = () => {
    setTransactions([]);
    setCategoryBudgets({});
    setMonthlyLimit(0);
    setMonthlyIncomes({});
    setRecurringSalary(0);
    setGoals([]);
  };

  const exportCSV = () => {
    const headers = [
      'Date',
      'Type',
      'Title',
      'Category',
      'Payment Method',
      'Amount (INR)',
      'Note',
    ];
    const rows = transactions.map((t) => [
      t.date,
      t.type,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.category,
      t.paymentMethod || 'UPI',
      t.amount,
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safePrefix =
      (profileName || 'aswin')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'user';
    link.setAttribute('download', `${safePrefix}-expenses-${getTodayISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return {
    transactions,
    categoryBudgets,
    monthlyLimit,
    monthlyIncomes,
    recurringSalary,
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
  };
}
