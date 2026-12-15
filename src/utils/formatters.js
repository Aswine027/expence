const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount, withDecimals = false) {
  const num = Number(amount) || 0;
  return withDecimals
    ? inrDecimalFormatter.format(num)
    : inrFormatter.format(Math.round(num));
}

export function formatCompactINR(amount) {
  const num = Math.abs(Number(amount) || 0);
  const sign = amount < 0 ? '-' : '';
  if (num >= 10000000) {
    return `${sign}₹${(num / 10000000).toFixed(1)}Cr`;
  }
  if (num >= 100000) {
    return `${sign}₹${(num / 100000).toFixed(1)}L`;
  }
  if (num >= 1000) {
    return `${sign}₹${(num / 1000).toFixed(num >= 10000 ? 0 : 1)}K`;
  }
  return `${sign}₹${Math.round(num)}`;
}

export function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getMonthKey(dateStr) {
  return dateStr ? dateStr.slice(0, 7) : getTodayISO().slice(0, 7);
}

export function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  const ny = d.getFullYear();
  const nm = String(d.getMonth() + 1).padStart(2, '0');
  return `${ny}-${nm}`;
}

export function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

/**
 * Returns the salary cycle key (YYYY-MM of the cycle's start month)
 * for a given YYYY-MM-DD date and salaryDay (e.g. 5 -> 5th to 4th of next month).
 */
export function getCycleKey(dateStr, salaryDay = 5) {
  const safeDate = dateStr || getTodayISO();
  const [y, m, d] = safeDate.split('-').map(Number);
  const baseKey = `${y}-${String(m || 1).padStart(2, '0')}`;
  const dayReset = Math.min(28, Math.max(1, Number(salaryDay) || 1));
  if (dayReset <= 1 || (d || 1) >= dayReset) {
    return baseKey;
  }
  return shiftMonthKey(baseKey, -1);
}

export function getCycleInfo(cycleKey, salaryDay = 5) {
  const [y, m] = cycleKey.split('-').map(Number);
  const dayReset = Math.min(28, Math.max(1, Number(salaryDay) || 1));

  if (dayReset <= 1) {
    const start = new Date(y, m - 1, 1);
    const nextStart = new Date(y, m, 1);
    const end = new Date(y, m, 0);
    const daysInCycle = end.getDate();

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const isCurrent = todayMidnight >= start && todayMidnight <= end;
    const daysLeft = isCurrent
      ? Math.max(1, Math.round((nextStart - todayMidnight) / 86400000))
      : daysInCycle;

    return {
      daysInCycle,
      daysLeft,
      isCurrent,
      shortLabel: start.toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      }),
      rangeLabel: `${start.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })} – ${end.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`,
      startShort: start.toLocaleDateString('en-IN', { month: 'short' }),
    };
  }

  const start = new Date(y, m - 1, dayReset);
  const nextStart = new Date(y, m, dayReset);
  const end = new Date(y, m, dayReset - 1);
  const daysInCycle = Math.round((nextStart - start) / 86400000);

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isCurrent = todayMidnight >= start && todayMidnight <= end;
  const daysLeft = isCurrent
    ? Math.max(1, Math.round((nextStart - todayMidnight) / 86400000))
    : daysInCycle;

  const startStr = start.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
  const endStr = end.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return {
    daysInCycle,
    daysLeft,
    isCurrent,
    shortLabel: `${startStr} - ${endStr}`,
    rangeLabel: `${startStr} ${start.getFullYear()} – ${endStr} ${end.getFullYear()}`,
    startShort: startStr,
  };
}

export function formatOrdinalDay(day) {
  const n = Number(day) || 1;
  if (n >= 11 && n <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatDateGroupLabel(dateStr) {
  const today = getTodayISO();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(
    yesterdayDate.getMonth() + 1
  ).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';

  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getLastNMonthKeys(count = 6, endMonthKey = getTodayISO().slice(0, 7)) {
  const result = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(shiftMonthKey(endMonthKey, -i));
  }
  return result;
}
