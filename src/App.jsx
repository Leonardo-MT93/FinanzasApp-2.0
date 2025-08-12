import React, { useState, useEffect } from 'react';
import MobileNavigation from './components/MobileNavigation.jsx';
import Dashboard from './components/Dashboard.jsx';
import MobileExpenseForm from './components/MobileExpenseForm.jsx';
import CurrentExpensesList from './components/CurrentExpensesList.jsx';
import OverviewPage from './components/OverviewPage.jsx';
import ExpenseDetailView from './components/ExpenseDetailView.jsx';
import CreditCardManager from './components/CreditCardManager.jsx';
import { VIEW_TYPES, EXPENSE_TIME_TYPES } from './utils/constants.js';
import { saveToLocalStorage, loadFromLocalStorage } from './utils/storage.js';

function App() {
  const [appState, setAppState] = useState(() => loadFromLocalStorage());
  const [currentView, setCurrentView] = useState(VIEW_TYPES.DASHBOARD);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Save to localStorage whenever appState changes
  useEffect(() => {
    saveToLocalStorage(appState);
  }, [appState]);

  const handleSalaryUpdate = (newSalary) => {
    setAppState(prev => ({
      ...prev,
      currentMonth: {
        ...prev.currentMonth,
        salary: newSalary,
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleUserNameUpdate = (newName) => {
    setAppState(prev => ({
      ...prev,
      userProfile: {
        ...prev.userProfile,
        name: newName,
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleAddExpense = (expense) => {
    const expenseList = expense.timeType === EXPENSE_TIME_TYPES.CURRENT ? 'currentExpenses' : 'futureExpenses';
    
    setAppState(prev => ({
      ...prev,
      currentMonth: {
        ...prev.currentMonth,
        [expenseList]: [...prev.currentMonth[expenseList], expense],
        updatedAt: new Date().toISOString()
      }
    }));
    
    // Navigate back to dashboard after adding expense
    setCurrentView(VIEW_TYPES.HOME);
  };

  const handleUpdateExpense = (updatedExpense) => {
    // Determine which list the expense belongs to
    const isInCurrent = appState.currentMonth.currentExpenses.some(exp => exp.id === updatedExpense.id);
    const expenseList = isInCurrent ? 'currentExpenses' : 'futureExpenses';
    
    setAppState(prev => ({
      ...prev,
      currentMonth: {
        ...prev.currentMonth,
        [expenseList]: prev.currentMonth[expenseList].map(expense =>
          expense.id === updatedExpense.id ? updatedExpense : expense
        ),
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleDeleteExpense = (expenseId) => {
    // Check both lists and remove from the appropriate one
    const isInCurrent = appState.currentMonth.currentExpenses.some(exp => exp.id === expenseId);
    const expenseList = isInCurrent ? 'currentExpenses' : 'futureExpenses';
    
    setAppState(prev => ({
      ...prev,
      currentMonth: {
        ...prev.currentMonth,
        [expenseList]: prev.currentMonth[expenseList].filter(expense => expense.id !== expenseId),
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleResetMonth = () => {
    setAppState(prev => ({
      ...prev,
      currentMonth: {
        ...prev.currentMonth,
        currentExpenses: prev.currentMonth.currentExpenses
          .filter(expense => expense.type === 'couple' || expense.paymentType === 'installments')
          .map(expense => {
            // Advance installments by 1 month
            if (expense.paymentType === 'installments' && expense.installments) {
              return {
                ...expense,
                installments: {
                  ...expense.installments,
                  current: Math.min(expense.installments.current + 1, expense.installments.total)
                }
              };
            }
            return expense;
          }),
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleSelectExpense = (expense) => {
    setSelectedExpense(expense);
    setCurrentView(VIEW_TYPES.EXPENSE_DETAIL);
  };

  const handleAddCard = (card) => {
    setAppState(prev => ({
      ...prev,
      creditCards: [...prev.creditCards, card]
    }));
  };

  const handleDeleteCard = (cardId) => {
    setAppState(prev => ({
      ...prev,
      creditCards: prev.creditCards.filter(card => card.id !== cardId)
    }));
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (view !== VIEW_TYPES.EXPENSE_DETAIL) {
      setSelectedExpense(null);
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case VIEW_TYPES.HOME:
        return (
          <Dashboard
            monthData={appState.currentMonth}
            creditCards={appState.creditCards}
            userProfile={appState.userProfile}
            onSelectExpense={handleSelectExpense}
            onViewChange={handleViewChange}
            onSalaryUpdate={handleSalaryUpdate}
            onUserNameUpdate={handleUserNameUpdate}
          />
        );
      
      case VIEW_TYPES.ADD_EXPENSE:
        return (
          <MobileExpenseForm
            onAddExpense={handleAddExpense}
          />
        );
      
      case VIEW_TYPES.CURRENT_EXPENSES:
        return (
          <CurrentExpensesList
            currentExpenses={appState.currentMonth.currentExpenses}
            onSelectExpense={handleSelectExpense}
            onResetMonth={handleResetMonth}
          />
        );
      
      case VIEW_TYPES.OVERVIEW:
        return (
          <OverviewPage
            monthData={appState.currentMonth}
            onSelectExpense={handleSelectExpense}
          />
        );
      
      case VIEW_TYPES.CREDIT_CARDS:
        return (
          <CreditCardManager
            creditCards={appState.creditCards}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
          />
        );
      
      case VIEW_TYPES.EXPENSE_DETAIL:
        return selectedExpense ? (
          <ExpenseDetailView
            expense={selectedExpense}
            onBack={() => {
              // Determine which view to return to based on expense type
              const isCurrentExpense = appState.currentMonth.currentExpenses.some(exp => exp.id === selectedExpense.id);
              handleViewChange(isCurrentExpense ? VIEW_TYPES.CURRENT_EXPENSES : VIEW_TYPES.OVERVIEW);
            }}
            onUpdate={handleUpdateExpense}
            onDelete={handleDeleteExpense}
          />
        ) : null;
      
      default:
        return (
          <Dashboard 
            monthData={appState.currentMonth} 
            creditCards={appState.creditCards} 
            userProfile={appState.userProfile}
            onSelectExpense={handleSelectExpense}
            onViewChange={handleViewChange}
            onSalaryUpdate={handleSalaryUpdate}
            onUserNameUpdate={handleUserNameUpdate}
          />
        );
    }
  };

  return (
    <div className="App">
      {renderCurrentView()}
      <MobileNavigation
        currentView={currentView}
        onViewChange={handleViewChange}
      />
    </div>
  );
}

export default App;