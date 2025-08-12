import React, { useState } from 'react';
import { Calendar, Users, RotateCcw, AlertTriangle, Filter, X } from 'lucide-react';
import { formatCurrency, formatShortDate, formatCurrencyByType } from '../utils/calculations.js';
import { EXPENSE_CATEGORIES, EXPENSE_TYPES, PAYMENT_TYPES } from '../utils/constants.js';

const CurrentExpensesList = ({ currentExpenses, onSelectExpense, onResetMonth }) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const filterOptions = [
    { value: 'all', label: 'Todos los gastos' },
    { value: 'individual', label: 'Gastos individuales' },
    { value: 'couple', label: 'Gastos de pareja' },
    { value: 'installments', label: 'Gastos en cuotas' },
    { value: 'one_time', label: 'Pagos únicos' }
  ];

  const filteredExpenses = currentExpenses.filter(expense => {
    if (filterType === 'all') return true;
    if (filterType === 'individual') return expense.type === EXPENSE_TYPES.INDIVIDUAL;
    if (filterType === 'couple') return expense.type === EXPENSE_TYPES.COUPLE;
    if (filterType === 'installments') return expense.paymentType === PAYMENT_TYPES.INSTALLMENTS;
    if (filterType === 'one_time') return expense.paymentType === PAYMENT_TYPES.ONE_TIME;
    return true;
  });

  const sortedExpenses = filteredExpenses
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Calcular estadísticas para el reset
  const coupleExpenses = currentExpenses.filter(expense => expense.type === 'couple').length;
  const installmentExpenses = currentExpenses.filter(expense => expense.paymentType === 'installments').length;
  const individualOneTimeExpenses = currentExpenses.filter(expense => 
    expense.type === 'individual' && expense.paymentType === 'one_time'
  ).length;

  const handleResetConfirm = () => {
    onResetMonth();
    setShowResetConfirm(false);
  };

  const currentFilter = filterOptions.find(option => option.value === filterType);

  if (currentExpenses.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-4 py-4">
            <h1 className="text-xl font-semibold text-gray-900">Gastos Actuales</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gastos que se restan de tu sueldo
            </p>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay gastos actuales
            </h3>
            <p className="text-gray-500 text-sm">
              Agrega gastos actuales para ver el impacto en tu presupuesto
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Gastos Actuales</h1>
              <p className="text-sm text-gray-500 mt-1">
                {filteredExpenses.length} de {currentExpenses.length} gastos
              </p>
            </div>
            
            <div className="flex space-x-2">
              {/* Filter Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`
                  px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center
                  ${filterType !== 'all' 
                    ? 'bg-primary-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                <Filter size={16} className="mr-1" />
                Filtrar
              </button>

              {/* Reset Month Button */}
              <button
                onClick={() => setShowResetConfirm(true)}
                className="bg-warning-500 text-white px-3 py-2 rounded-lg hover:bg-warning-600 transition-colors flex items-center text-sm font-medium"
              >
                <RotateCcw size={16} className="mr-1" />
                Reiniciar
              </button>
            </div>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-700">Filtrar por tipo:</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {filterOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setFilterType(option.value);
                      setShowFilters(false);
                    }}
                    className={`
                      text-xs p-2 rounded-lg transition-colors text-left
                      ${filterType === option.value 
                        ? 'bg-primary-500 text-white' 
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Filter Display */}
          {filterType !== 'all' && (
            <div className="mt-3 flex items-center">
              <span className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                Filtro: {currentFilter?.label}
              </span>
              <button
                onClick={() => setFilterType('all')}
                className="ml-2 text-xs text-gray-500 hover:text-gray-700"
              >
                Limpiar filtro
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle size={24} className="text-warning-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                ¿Reiniciar Mes?
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Esta acción eliminará gastos individuales de 1 pago, pero mantendrá:
              </p>
            </div>

            {/* What will be kept */}
            <div className="bg-success-50 rounded-lg p-3 mb-4">
              <h4 className="text-sm font-medium text-success-800 mb-2">✅ Se mantendrán:</h4>
              <ul className="text-sm text-success-700 space-y-1">
                <li>• {coupleExpenses} gastos de pareja</li>
                <li>• {installmentExpenses} gastos en cuotas (se avanza 1 mes)</li>
              </ul>
            </div>

            {/* What will be deleted */}
            <div className="bg-error-50 rounded-lg p-3 mb-6">
              <h4 className="text-sm font-medium text-error-800 mb-2">❌ Se eliminarán:</h4>
              <ul className="text-sm text-error-700 space-y-1">
                <li>• {individualOneTimeExpenses} gastos individuales de 1 pago</li>
              </ul>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleResetConfirm}
                className="flex-1 bg-warning-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-warning-600 transition-colors"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expense List */}
      <div className="flex-1 px-4 py-4">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay gastos con este filtro
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              Prueba con otro filtro o agrega más gastos
            </p>
            <button
              onClick={() => setFilterType('all')}
              className="bg-primary-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
            >
              Ver Todos los Gastos
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
            {sortedExpenses.map(expense => {
              // Calcular el monto que se muestra (50% si es de pareja)
              const displayAmount = expense.type === 'couple' ? expense.amount / 2 : expense.amount;
              
              return (
                <div 
                  key={expense.id} 
                  className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => onSelectExpense(expense)}
                >
                  {/* Single line layout - SOLO información esencial */}
                  <div className="flex items-center justify-between">
                    {/* Left side: Name and date */}
                    <div className="flex-1 min-w-0 pr-3">
                      <div className="flex items-center text-sm">
                        {/* Couple icon - SOLO para gastos de pareja */}
                        {expense.type === 'couple' && (
                          <Users size={14} className="text-primary-600 mr-2 flex-shrink-0" />
                        )}
                        
                        {/* Title with truncation */}
                        <h3 className="font-medium text-gray-900 truncate mr-3">
                          {expense.description}
                        </h3>
                        
                        {/* Date */}
                        <div className="flex items-center text-xs text-gray-500 flex-shrink-0">
                          <Calendar size={12} className="mr-1" />
                          <span>{formatShortDate(expense.date)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: Amount and payment type */}
                    <div className="flex items-center space-x-3 flex-shrink-0">
                      {/* Payment type indicator */}
                      <span className={`
                        text-xs px-2 py-1 rounded-full font-medium
                        ${expense.paymentType === 'installments' 
                          ? 'bg-warning-100 text-warning-700' 
                          : 'bg-gray-100 text-gray-700'
                        }
                      `}>
                        {expense.paymentType === 'installments' ? 'Cuotas' : '1 Pago'}
                      </span>
                      
                      {/* Amount - Muestra 50% si es de pareja */}
                      <p className="text-sm font-semibold text-gray-900">
                        {formatCurrencyByType(displayAmount, expense.currency)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info about Reset */}
        {individualOneTimeExpenses > 0 && (
          <div className="mt-4 bg-warning-50 rounded-xl p-4 border border-warning-200">
            <h3 className="text-sm font-medium text-warning-800 mb-2">
              💡 Sobre "Reiniciar Mes"
            </h3>
            <p className="text-sm text-warning-700">
              Esta función es útil al comenzar un nuevo mes. Elimina solo los gastos individuales de 1 pago, 
              mantiene los gastos de pareja y avanza las cuotas 1 mes.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrentExpensesList;