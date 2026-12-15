import {
  Utensils,
  ShoppingBasket,
  Car,
  ShoppingBag,
  Zap,
  Home,
  Film,
  HeartPulse,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Smartphone,
  CreditCard,
  Banknote,
  Landmark,
} from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  {
    id: 'food',
    label: 'Food & Dining',
    shortLabel: 'Food',
    icon: Utensils,
    color: '#F97316',
    bgClass: 'bg-orange-500/15 text-orange-500 dark:text-orange-400',
  },
  {
    id: 'groceries',
    label: 'Groceries',
    shortLabel: 'Groceries',
    icon: ShoppingBasket,
    color: '#84CC16',
    bgClass: 'bg-lime-500/15 text-lime-600 dark:text-lime-400',
  },
  {
    id: 'transport',
    label: 'Travel & Fuel',
    shortLabel: 'Travel',
    icon: Car,
    color: '#3B82F6',
    bgClass: 'bg-blue-500/15 text-blue-500 dark:text-blue-400',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    shortLabel: 'Shopping',
    icon: ShoppingBag,
    color: '#EC4899',
    bgClass: 'bg-pink-500/15 text-pink-500 dark:text-pink-400',
  },
  {
    id: 'bills',
    label: 'Bills & Recharge',
    shortLabel: 'Bills',
    icon: Zap,
    color: '#EAB308',
    bgClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'rent',
    label: 'Rent & Home',
    shortLabel: 'Rent',
    icon: Home,
    color: '#8B5CF6',
    bgClass: 'bg-violet-500/15 text-violet-500 dark:text-violet-400',
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    shortLabel: 'Fun',
    icon: Film,
    color: '#06B6D4',
    bgClass: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
  },
  {
    id: 'health',
    label: 'Health & Meds',
    shortLabel: 'Health',
    icon: HeartPulse,
    color: '#EF4444',
    bgClass: 'bg-rose-500/15 text-rose-500 dark:text-rose-400',
  },
  {
    id: 'other',
    label: 'Other',
    shortLabel: 'Other',
    icon: MoreHorizontal,
    color: '#64748B',
    bgClass: 'bg-slate-500/15 text-slate-500 dark:text-slate-400',
  },
];

export const INCOME_CATEGORIES = [
  {
    id: 'salary',
    label: 'Salary',
    shortLabel: 'Salary',
    icon: Briefcase,
    color: '#10B981',
    bgClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'freelance',
    label: 'Freelance',
    shortLabel: 'Freelance',
    icon: Laptop,
    color: '#14B8A6',
    bgClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
  },
  {
    id: 'investment',
    label: 'Returns',
    shortLabel: 'Returns',
    icon: TrendingUp,
    color: '#6366F1',
    bgClass: 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-400',
  },
  {
    id: 'gift',
    label: 'Cashback & Gift',
    shortLabel: 'Gift',
    icon: Gift,
    color: '#F59E0B',
    bgClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const CATEGORY_MAP = Object.fromEntries(
  ALL_CATEGORIES.map((cat) => [cat.id, cat])
);

export const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI', icon: Smartphone },
  { id: 'Card', label: 'Card', icon: CreditCard },
  { id: 'Cash', label: 'Cash', icon: Banknote },
  { id: 'Bank', label: 'Bank', icon: Landmark },
];

export function getCategoryById(id) {
  return CATEGORY_MAP[id] || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}
