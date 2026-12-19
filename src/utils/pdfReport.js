import { jsPDF } from 'jspdf';
import { EXPENSE_CATEGORIES, getCategoryById } from '../data/categories';
import { getCycleInfo, getCycleKey, getTodayISO } from './formatters';

function formatPdfRs(amount) {
  const num = Math.round(Number(amount) || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}Rs. ${Math.abs(num).toLocaleString('en-IN')}`;
}

export function downloadMonthlyPDFReport({
  selectedMonth,
  salaryDay = 5,
  profileName = 'Aswin',
  transactions,
  monthlyIncome = 0,
  monthlyLimit = 0,
}) {
  const safeDisplayName = String(profileName || 'Aswin').trim() || 'Aswin';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const cycleInfo = getCycleInfo(selectedMonth, salaryDay);

  const monthTxs = transactions
    .filter((t) => getCycleKey(t.date, salaryDay) === selectedMonth)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const dailyIncomeTotal = monthTxs
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = monthTxs
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = monthlyIncome + dailyIncomeTotal;
  const remainingBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.round((remainingBalance / totalIncome) * 100) : 0;

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setFillColor(16, 185, 129);
  doc.roundedRect(margin, 8, 10, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Rs', margin + 2.3, 14.8);

  doc.setFontSize(16);
  doc.text(`${safeDisplayName} - Monthly Expense Report`, margin + 14, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Cycle: ${cycleInfo.rangeLabel}   |   Generated: ${getTodayISO()}`,
    margin + 14,
    21
  );

  // Summary Cards (4 boxes)
  let y = 42;
  const gap = 3.5;
  const cardW = (contentWidth - gap * 3) / 4;
  const cards = [
    { label: 'MONTHLY INCOME', value: formatPdfRs(monthlyIncome), color: [16, 185, 129] },
    { label: 'DAILY INCOME', value: formatPdfRs(dailyIncomeTotal), color: [20, 184, 166] },
    { label: 'TOTAL EXPENSES', value: formatPdfRs(totalExpense), color: [244, 63, 94] },
    {
      label: 'BALANCE LEFT',
      value: formatPdfRs(remainingBalance),
      color: remainingBalance >= 0 ? [5, 150, 105] : [225, 29, 72],
    },
  ];

  cards.forEach((card, idx) => {
    const x = margin + idx * (cardW + gap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, cardW, 20, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 3, y + 6.5);

    doc.setFontSize(10.5);
    doc.setTextColor(card.color[0], card.color[1], card.color[2]);
    doc.text(card.value, x + 3, y + 14.5);
  });

  y += 26;

  // Overview Summary Line
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const budgetSummary =
    monthlyLimit > 0
      ? `Budget Cap: ${formatPdfRs(monthlyLimit)} (${Math.round(
          (totalExpense / monthlyLimit) * 100
        )}% used)`
      : 'Budget Cap: Not set';
  doc.text(
    `Total Income: ${formatPdfRs(totalIncome)}   |   Savings Rate: ${
      totalIncome > 0 ? `${savingsRate}%` : 'N/A'
    }   |   ${budgetSummary}`,
    margin + 4,
    y + 7
  );

  y += 18;

  // Category Breakdown Section
  const catTotals = {};
  const catCounts = {};
  monthTxs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      catCounts[t.category] = (catCounts[t.category] || 0) + 1;
    });

  const breakdown = EXPENSE_CATEGORIES.map((cat) => ({
    label: cat.label,
    count: catCounts[cat.id] || 0,
    amount: catTotals[cat.id] || 0,
    pct: totalExpense > 0 ? Math.round(((catTotals[cat.id] || 0) / totalExpense) * 100) : 0,
  }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Expense Breakdown by Category', margin, y);
  y += 4;

  if (breakdown.length === 0) {
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('No expense transactions recorded for this month.', margin, y);
    y += 10;
  } else {
    // Table Header
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('Category', margin + 3, y + 5.2);
    doc.text('Items', margin + 96, y + 5.2);
    doc.text('Share', margin + 122, y + 5.2);
    doc.text('Amount', margin + contentWidth - 3, y + 5.2, { align: 'right' });
    y += 7.5;

    breakdown.forEach((row, i) => {
      if (y > pageHeight - 24) {
        doc.addPage();
        y = 16;
      }
      if (i % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 7, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(row.label, margin + 3, y + 4.8);
      doc.text(String(row.count), margin + 96, y + 4.8);
      doc.text(`${row.pct}%`, margin + 122, y + 4.8);
      doc.setFont('helvetica', 'bold');
      doc.text(formatPdfRs(row.amount), margin + contentWidth - 3, y + 4.8, {
        align: 'right',
      });
      y += 7;
    });
    y += 8;
  }

  // Transactions Table Section
  if (y > pageHeight - 36) {
    doc.addPage();
    y = 16;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Transactions (${monthTxs.length})`, margin, y);
  y += 4;

  const drawTxHeader = () => {
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('Date', margin + 3, y + 5.2);
    doc.text('Title', margin + 27, y + 5.2);
    doc.text('Category', margin + 92, y + 5.2);
    doc.text('Mode', margin + 126, y + 5.2);
    doc.text('Amount', margin + contentWidth - 3, y + 5.2, { align: 'right' });
    y += 7.5;
  };

  if (monthTxs.length === 0) {
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('No transactions recorded for this month.', margin, y);
  } else {
    drawTxHeader();

    monthTxs.forEach((tx, idx) => {
      if (y > pageHeight - 18) {
        doc.addPage();
        y = 16;
        drawTxHeader();
      }
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 7, 'F');
      }

      const cat = getCategoryById(tx.category);
      const isIncome = tx.type === 'income';
      const titleText = (tx.title || cat.label).slice(0, 34);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(tx.date || '', margin + 3, y + 4.8);

      doc.setTextColor(15, 23, 42);
      doc.text(titleText, margin + 27, y + 4.8);

      doc.setTextColor(71, 85, 105);
      doc.text(cat.shortLabel, margin + 92, y + 4.8);
      doc.text(tx.paymentMethod || 'UPI', margin + 126, y + 4.8);

      doc.setFont('helvetica', 'bold');
      if (isIncome) {
        doc.setTextColor(5, 150, 105);
      } else {
        doc.setTextColor(225, 29, 72);
      }
      doc.text(
        `${isIncome ? '+' : '-'}${formatPdfRs(tx.amount)}`,
        margin + contentWidth - 3,
        y + 4.8,
        { align: 'right' }
      );
      y += 7;
    });
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${safeDisplayName} Expense Tracker  |  Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const safeFileSlug = safeDisplayName.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'Expense';
  doc.save(`${safeFileSlug}-Expense-Report-${selectedMonth}.pdf`);
}
