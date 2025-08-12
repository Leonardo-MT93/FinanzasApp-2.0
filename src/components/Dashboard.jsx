import React, { useState } from 'react';
import { PlusCircle, DollarSign, CreditCard, TrendingUp, User, Edit3 } from 'lucide-react';
import MobileSalaryForm from './MobileSalaryForm';
import MobileExpenseForm from './MobileExpenseForm';
import CreditCardManager from './CreditCardManager';
import { formatCurrency } from '../utils/calculations';

const Dashboard = ({ 
  monthData, 
  creditCards, 
  userProfile, 
  onSalaryUpdate, 
  onUserNameUpdate,
  onExpenseAdd,
  onCreditCardAdd,
  onCreditCardUpdate,
  onCreditCardDelete
}) => {
  const [showSalaryForm, setShowSalaryForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showCreditCardManager, setShowCreditCardManager] = useState(false);

  const totalExpenses = monthData.currentExpenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
  const remainingBudget = monthData.salary - totalExpenses;

  const upcomingPayments = creditCards.filter(card => {
    const today = new Date();
    const paymentDate = new Date(today.getFullYear(), today.getMonth(), card.paymentDay);
    const daysUntilPayment = Math.ceil((paymentDate - today) / (1000 * 60 * 60 * 24));
    return daysUntilPayment >= 0 && daysUntilPayment <= 7;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Hola, {userProfile.name && userProfile.name.trim() ? userProfile.name : 'sin nombre'}
              </h1>
              <p className="text-sm text-gray-500">
                {new Date().toLocaleDateString('es-ES', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <button
              onClick={() => setShowSalaryForm(true)}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Edit3 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="px-4 py-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center space-x-2">
              <DollarSign className="text-green-600" size={20} />
              <span className="text-sm text-gray-600">Sueldo</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 mt-1">
              {formatCurrency(monthData.salary)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center space-x-2">
              <TrendingUp className="text-blue-600" size={20} />
              <span className="text-sm text-gray-600">Gastos</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 mt-1">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-2">
            <DollarSign className={`${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`} size={20} />
            <span className="text-sm text-gray-600">Disponible</span>
          </div>
          <p className={`text-xl font-bold mt-1 ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(remainingBudget)}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {upcomingPayments.length > 0 && (
        <div className="px-4 pb-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">
              Próximos pagos de tarjetas
            </h3>
            {upcomingPayments.map(card => (
              <div key={card.id} className="text-sm text-yellow-700">
                {card.name} - Día {card.paymentDay}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Credit Cards Status */}
      <div className="px-4 pb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Estado de Tarjetas</h2>
        {creditCards.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <CreditCard className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600">No hay tarjetas registradas</p>
            <button
              onClick={() => setShowCreditCardManager(true)}
              className="mt-2 text-blue-600 text-sm hover:text-blue-700"
            >
              Agregar primera tarjeta
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {creditCards.map(card => {
              const now = new Date();
              const currentYear = now.getFullYear();
              const currentMonth = now.getMonth();
              const currentDay = now.getDate();
              
              // Compatibilidad con tarjetas antiguas
              const cardWithDefaults = {
                ...card,
                closingMonth: card.closingMonth ?? new Date().getMonth(),
                paymentMonth: card.paymentMonth ?? new Date().getMonth(),
                paymentDay: card.paymentDay ?? card.expirationDay
              };
              
              // Crear fecha de vencimiento del pago para este mes
              let paymentDate = new Date(currentYear, cardWithDefaults.paymentMonth, cardWithDefaults.paymentDay);
              
              // Si estamos en el mismo mes que el vencimiento
              if (currentMonth === cardWithDefaults.paymentMonth) {
                // Si ya pasó la fecha de vencimiento este mes, está vencida
                if (currentDay > cardWithDefaults.paymentDay) {
                  paymentDate = new Date(currentYear + 1, cardWithDefaults.paymentMonth, cardWithDefaults.paymentDay);
                }
              } 
              // Si el mes de vencimiento ya pasó este año, calcular para el próximo año
              else if (currentMonth > cardWithDefaults.paymentMonth) {
                paymentDate = new Date(currentYear + 1, cardWithDefaults.paymentMonth, cardWithDefaults.paymentDay);
              }
              
              const daysUntilPayment = Math.ceil((paymentDate - now) / (1000 * 60 * 60 * 24));
              
              let status, statusColor, bgColor;
              if (daysUntilPayment < 0) {
                status = 'Vencida';
                statusColor = 'text-red-700';
                bgColor = 'bg-red-50 border-red-200';
              } else if (daysUntilPayment === 0) {
                status = 'Vence hoy';
                statusColor = 'text-yellow-700';
                bgColor = 'bg-yellow-50 border-yellow-200';
              } else if (daysUntilPayment <= 3) {
                status = `${daysUntilPayment} días`;
                statusColor = 'text-yellow-700';
                bgColor = 'bg-yellow-50 border-yellow-200';
              } else {
                status = `${daysUntilPayment} días`;
                statusColor = 'text-green-700';
                bgColor = 'bg-green-50 border-green-200';
              }

              return (
                <div key={card.id} className={`rounded-lg p-3 border ${bgColor}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{card.name}</p>
                      <p className="text-xs text-gray-600">
                        Vence: {cardWithDefaults.paymentDay}/{cardWithDefaults.paymentMonth + 1}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${statusColor}`}>{status}</p>
                      {daysUntilPayment < 0 && (
                        <p className="text-xs text-red-600">
                          {Math.abs(daysUntilPayment)} días atrasada
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <button
              onClick={() => setShowCreditCardManager(true)}
              className="w-full bg-gray-100 text-gray-700 rounded-lg p-3 text-sm hover:bg-gray-200 transition-colors"
            >
              Gestionar Tarjetas
            </button>
          </div>
        )}
      </div>

      {/* Recent Expenses */}
      {monthData.currentExpenses && monthData.currentExpenses.length > 0 && (
        <div className="px-4 pb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Gastos recientes</h2>
          <div className="bg-white rounded-lg shadow-sm">
            {monthData.currentExpenses.slice(-3).reverse().map((expense, index) => (
              <div key={expense.id} className={`p-4 ${index !== 0 ? 'border-t border-gray-100' : ''}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900">{expense.description}</p>
                    <p className="text-sm text-gray-500">{expense.category}</p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(expense.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showSalaryForm && (
        <MobileSalaryForm
          userProfile={userProfile}
          currentSalary={monthData.salary}
          onSalaryUpdate={onSalaryUpdate}
          onUserNameUpdate={onUserNameUpdate}
          onClose={() => setShowSalaryForm(false)}
        />
      )}

      {showExpenseForm && (
        <MobileExpenseForm
          onSave={onExpenseAdd}
          onClose={() => setShowExpenseForm(false)}
        />
      )}

      {showCreditCardManager && (
        <CreditCardManager
          creditCards={creditCards}
          onAdd={onCreditCardAdd}
          onUpdate={onCreditCardUpdate}
          onDelete={onCreditCardDelete}
          onClose={() => setShowCreditCardManager(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;