import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { EXPENSE_TYPES, CURRENCIES } from './constants.js';

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const formatCurrencyByType = (amount, currency = CURRENCIES.ARS) => {
  if (currency === CURRENCIES.USD) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  }
  return formatCurrency(amount);
};
export const calculateTotalCurrentExpenses = (currentExpenses) => {
  return currentExpenses.reduce((total, expense) => {
    const amount = expense.type === EXPENSE_TYPES.COUPLE ? expense.amount / 2 : expense.amount;
    return total + amount;
  }, 0);
};

export const calculateTotalFutureExpenses = (futureExpenses, currency = null) => {
  return futureExpenses
    .filter(expense => currency ? expense.currency === currency : true)
    .reduce((total, expense) => {
      const amount = expense.type === EXPENSE_TYPES.COUPLE ? expense.amount / 2 : expense.amount;
      return total + amount;
    }, 0);
};

export const calculateAvailableMoney = (salary, currentExpenses) => {
  const totalExpenses = calculateTotalCurrentExpenses(currentExpenses);
  return salary - totalExpenses;
};

export const getExpensesByCategory = (expenses) => {
  const categoryTotals = {};
  
  expenses.forEach(expense => {
    const amount = expense.type === EXPENSE_TYPES.COUPLE ? expense.amount / 2 : expense.amount;
    categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + amount;
  });
  
  return categoryTotals;
};

export const formatDate = (date) => {
  return format(new Date(date), "d 'de' MMMM, yyyy", { locale: es });
};

export const formatShortDate = (date) => {
  return format(new Date(date), 'dd/MM', { locale: es });
};

export const calculateInstallmentProgress = (installments) => {
  if (!installments || installments.total <= 1) return null;
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const expenseDate = new Date(installments.startDate);
  
  const monthsDiff = (currentYear - expenseDate.getFullYear()) * 12 + 
                    (currentMonth - expenseDate.getMonth());
  
  const currentInstallment = Math.min(monthsDiff + 1, installments.total);
  const progress = (currentInstallment / installments.total) * 100;
  
  return {
    current: currentInstallment,
    total: installments.total,
    progress: Math.round(progress),
    isComplete: currentInstallment >= installments.total
  };
};