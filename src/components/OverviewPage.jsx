import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Calendar, Users, DollarSign, Clock, Filter, X } from 'lucide-react';
import { formatCurrency, formatShortDate, formatCurrencyByType, calculateTotalCurrentExpenses, calculateTotalFutureExpenses } from '../utils/calculations.js';
import { CURRENCIES, EXPENSE_CATEGORIES } from '../utils/constants.js';

const OverviewPage = ({ monthData, onSelectExpense }) => {
  const [filterCategory, setFilterCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const totalCurrentExpenses = calculateTotalCurrentExpenses(monthData.currentExpenses);
  const totalFutureExpensesARS = calculateTotalFutureExpenses(monthData.futureExpenses, CURRENCIES.ARS);
  const totalFutureExpensesUSD = calculateTotalFutureExpenses(monthData.futureExpenses, CURRENCIES.USD);

  const filterOptions = [
    { value: 'all', label: 'Todas las categorías' },
    ...EXPENSE_CATEGORIES.map(cat => ({ value: cat, label: cat }))
  ];

  const filteredFutureExpenses = monthData.futureExpenses.filter(expense => {
    if (filterCategory === 'all') return true;
    return expense.category === filterCategory;
  });

  const sortedFutureExpenses = filteredFutureExpenses
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const currentFilter = filterOptions.find(option => option.value === filterCategory);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Resumen de Gastos</h1>
          <p className="text-sm text-gray-500 mt-1">
            Vista general de gastos actuales y futuros
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {/* Current Expenses Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center mr-4">
                <TrendingUp size={20} className="text-success-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Gastos Actuales</h2>
                <p className="text-sm text-gray-500">Total gastado hasta hoy</p>
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {formatCurrency(totalCurrentExpenses)}
            </p>
            <p className="text-sm text-gray-500">
              {monthData.currentExpenses.length} gasto{monthData.currentExpenses.length !== 1 ? 's' : ''} registrado{monthData.currentExpenses.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Future Expenses Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center mr-4">
                <Clock size={20} className="text-warning-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Gastos Futuros</h2>
                <p className="text-sm text-gray-500">Próximos pagos programados</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <span className="text-lg mr-2">🇦🇷</span>
                <span className="text-sm font-medium text-gray-700">Pesos</span>
              </div>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(totalFutureExpensesARS)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <span className="text-lg mr-2">🇺🇸</span>
                <span className="text-sm font-medium text-gray-700">Dólares</span>
              </div>
              <p className="text-xl font-bold text-gray-900">
                {totalFutureExpensesUSD > 0 ? `US$${totalFutureExpensesUSD.toFixed(2)}` : 'US$0.00'}
              </p>
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              {monthData.futureExpenses.length} gasto{monthData.futureExpenses.length !== 1 ? 's' : ''} futuro{monthData.futureExpenses.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Future Expenses List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Lista de Gastos Futuros</h2>
              
              {monthData.futureExpenses.length > 0 && (
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`
                    px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center
                    ${filterCategory !== 'all' 
                      ? 'bg-primary-500 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  <Filter size={16} className="mr-1" />
                  Filtrar
                </button>
              )}
            </div>

            {/* Filter Options */}
            {showFilters && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-700">Filtrar por categoría:</h3>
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
                        setFilterCategory(option.value);
                        setShowFilters(false);
                      }}
                      className={`
                        text-xs p-2 rounded-lg transition-colors text-left
                        ${filterCategory === option.value 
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
            {filterCategory !== 'all' && (
              <div className="mt-3 flex items-center">
                <span className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                  Filtro: {currentFilter?.label}
                </span>
                <button
                  onClick={() => setFilterCategory('all')}
                  className="ml-2 text-xs text-gray-500 hover:text-gray-700"
                >
                  Limpiar filtro
                </button>
              </div>
            )}
          </div>
          
          {monthData.futureExpenses.length === 0 ? (
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock size={20} className="text-gray-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                No hay gastos futuros
              </h3>
              <p className="text-xs text-gray-500">
                Agrega gastos futuros para planificar mejor tu presupuesto
              </p>
            </div>
          ) : filteredFutureExpenses.length === 0 ? (
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Filter size={20} className="text-gray-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                No hay gastos con este filtro
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Prueba con otro filtro o agrega más gastos futuros
              </p>
              <button
                onClick={() => setFilterCategory('all')}
                className="bg-primary-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
              >
                Ver Todos los Gastos
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {sortedFutureExpenses.map(expense => {
                // Calcular el monto que se muestra (50% si es de pareja)
                const displayAmount = expense.type === 'couple' ? expense.amount / 2 : expense.amount;
                
                return (
                  <div 
                    key={expense.id} 
                    className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => onSelectExpense(expense)}
                  >
                    <div className="flex items-center justify-between">
                      {/* Left side: Name, category and date */}
                      <div className="flex-1 min-w-0 pr-3">
                        <div className="flex items-center text-sm mb-1">
                          {/* Couple icon - SOLO para gastos de pareja */}
                          {expense.type === 'couple' && (
                            <Users size={14} className="text-primary-600 mr-2 flex-shrink-0" />
                          )}
                          
                          {/* Title with truncation */}
                          <h3 className="font-medium text-gray-900 truncate">
                            {expense.description}
                          </h3>
                        </div>
                        
                        <div className="flex items-center text-xs text-gray-500 space-x-3">
                          {/* Category */}
                          <span className="bg-gray-100 px-2 py-1 rounded-full">
                            {expense.category}
                          </span>
                          
                          {/* Date */}
                          <div className="flex items-center">
                            <Calendar size={12} className="mr-1" />
                            <span>{formatShortDate(expense.date)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right side: Currency flag, amount and payment type */}
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        {/* Currency flag */}
                        <span className="text-lg">
                          {expense.currency === CURRENCIES.USD ? '🇺🇸' : '🇦🇷'}
                        </span>
                        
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
        </div>

        {/* Tips */}
        <div className="bg-primary-50 rounded-xl p-4 border border-primary-200">
          <h3 className="text-sm font-medium text-primary-800 mb-2">
            💡 Consejos de Planificación
          </h3>
          <ul className="text-sm text-primary-700 space-y-1">
            <li>• Los gastos actuales se restan de tu sueldo inmediatamente</li>
            <li>• Los gastos futuros te ayudan a planificar próximos meses</li>
            <li>• Revisa regularmente tus gastos futuros para ajustar tu presupuesto</li>
            <li>• Los gastos de pareja se dividen automáticamente 50/50</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;