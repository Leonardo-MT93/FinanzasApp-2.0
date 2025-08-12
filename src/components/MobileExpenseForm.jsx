import React, { useState } from 'react';
import { Save, Calculator, Users, User, Calendar, DollarSign, Clock, Zap } from 'lucide-react';
import { EXPENSE_CATEGORIES, EXPENSE_TYPES, PAYMENT_TYPES, CURRENCIES, EXPENSE_TIME_TYPES } from '../utils/constants.js';
import { formatCurrency } from '../utils/calculations.js';

const MobileExpenseForm = ({ onAddExpense }) => {
  const [formData, setFormData] = useState({
    description: '',
    notes: '',
    amount: '',
    currency: CURRENCIES.ARS,
    date: new Date().toISOString().split('T')[0], // Formato YYYY-MM-DD
    category: EXPENSE_CATEGORIES[0],
    type: EXPENSE_TYPES.INDIVIDUAL,
    paymentType: PAYMENT_TYPES.ONE_TIME,
    timeType: EXPENSE_TIME_TYPES.CURRENT,
    installments: {
      total: 2,
      amount: 0
    }
  });

  const [showCalculator, setShowCalculator] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleInstallmentChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      installments: {
        ...prev.installments,
        [field]: value
      }
    }));
  };

  const calculateInstallmentAmount = () => {
    const totalAmount = parseFloat(formData.installments.amount) || 0;
    const totalInstallments = parseInt(formData.installments.total) || 1;
    return totalAmount / totalInstallments;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.description.trim()) {
      alert('Por favor ingresa una descripción');
      return;
    }

    let finalAmount;
    if (formData.paymentType === PAYMENT_TYPES.INSTALLMENTS) {
      if (!formData.installments.amount || formData.installments.amount <= 0) {
        alert('Por favor ingresa el monto total de las cuotas');
        return;
      }
      finalAmount = calculateInstallmentAmount();
    } else {
      if (!formData.amount || formData.amount <= 0) {
        alert('Por favor ingresa un monto válido');
        return;
      }
      finalAmount = parseFloat(formData.amount);
    }

    const expense = {
      id: Date.now().toString(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
      amount: finalAmount,
      currency: formData.currency,
      category: formData.category,
      type: formData.type,
      paymentType: formData.paymentType,
      timeType: formData.timeType,
      date: new Date(formData.date + 'T12:00:00').toISOString(), // Mediodía para evitar problemas de zona horaria
      installments: formData.paymentType === PAYMENT_TYPES.INSTALLMENTS ? {
        total: parseInt(formData.installments.total),
        current: 1,
        totalAmount: parseFloat(formData.installments.amount),
        startDate: new Date(formData.date + 'T12:00:00').toISOString()
      } : null
    };

    onAddExpense(expense);
    
    // Reset form
    setFormData({
      description: '',
      notes: '',
      amount: '',
      currency: CURRENCIES.ARS,
      date: new Date().toISOString().split('T')[0],
      category: EXPENSE_CATEGORIES[0],
      type: EXPENSE_TYPES.INDIVIDUAL,
      paymentType: PAYMENT_TYPES.ONE_TIME,
      timeType: EXPENSE_TIME_TYPES.CURRENT,
      installments: {
        total: 2,
        amount: 0
      }
    });
    
    setShowCalculator(false);
  };

  const toggleCalculator = () => {
    setShowCalculator(!showCalculator);
    if (!showCalculator) {
      setFormData(prev => ({ ...prev, paymentType: PAYMENT_TYPES.INSTALLMENTS }));
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Agregar Gasto</h1>
          <p className="text-sm text-gray-500 mt-1">
            Registra un nuevo gasto en tu presupuesto
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 px-4 py-4 space-y-4">
        {/* Description */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Descripción *
          </label>
          <input
            type="text"
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="¿En qué gastaste?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        {/* Notes */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
            Notas (opcional)
          </label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder="Detalles adicionales..."
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
          />
        </div>

        {/* Category */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Categoría
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {EXPENSE_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar size={16} className="inline mr-1" />
            Fecha del Gasto
          </label>
          <input
            type="date"
            id="date"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Puedes agregar gastos futuros o pasados
          </p>
        </div>

        {/* Currency */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <DollarSign size={16} className="inline mr-1" />
            Moneda
          </label>
          {formData.timeType === EXPENSE_TIME_TYPES.CURRENT && (
            <p className="text-xs text-blue-600 mb-3">
              💡 Los gastos actuales solo pueden ser en pesos
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleInputChange('currency', CURRENCIES.ARS)}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.currency === CURRENCIES.ARS 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <span className="text-lg mr-2">🇦🇷</span>
              Pesos (ARS)
            </button>
            <button
              type="button"
              disabled={formData.timeType === EXPENSE_TIME_TYPES.CURRENT}
              onClick={() => handleInputChange('currency', CURRENCIES.USD)}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.timeType === EXPENSE_TIME_TYPES.CURRENT 
                  ? 'border-gray-200 text-gray-400 cursor-not-allowed bg-gray-50'
                  : formData.currency === CURRENCIES.USD 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <span className="text-lg mr-2">🇺🇸</span>
              Dólares (USD)
            </button>
          </div>
        </div>

        {/* Expense Type */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Tipo de Gasto
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleInputChange('type', EXPENSE_TYPES.INDIVIDUAL)}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.type === EXPENSE_TYPES.INDIVIDUAL 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <User size={18} className="mr-2" />
              Individual
            </button>
            <button
              type="button"
              onClick={() => handleInputChange('type', EXPENSE_TYPES.COUPLE)}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.type === EXPENSE_TYPES.COUPLE 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <Users size={18} className="mr-2" />
              Pareja
            </button>
          </div>
          {formData.type === EXPENSE_TYPES.COUPLE && (
            <p className="text-xs text-primary-600 mt-2">
              Registra un gasto actual o futuro
            </p>
          )}
        </div>

        {/* Time Type - Current vs Future */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Tipo de Tiempo
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                handleInputChange('timeType', EXPENSE_TIME_TYPES.CURRENT);
                handleInputChange('currency', CURRENCIES.ARS); // Force ARS for current expenses
              }}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.timeType === EXPENSE_TIME_TYPES.CURRENT 
                  ? 'border-success-500 bg-success-50 text-success-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <Zap size={18} className="mr-2" />
              Gasto Actual
            </button>
            <button
              type="button"
              onClick={() => handleInputChange('timeType', EXPENSE_TIME_TYPES.FUTURE)}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.timeType === EXPENSE_TIME_TYPES.FUTURE 
                  ? 'border-warning-500 bg-warning-50 text-warning-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <Clock size={18} className="mr-2" />
              Gasto Futuro
            </button>
          </div>
          <div className="mt-3 text-xs">
            {formData.timeType === EXPENSE_TIME_TYPES.CURRENT ? (
              <p className="text-success-700 bg-success-50 p-2 rounded">
                ✅ Se resta de tu sueldo actual (solo pesos)
              </p>
            ) : (
              <p className="text-warning-700 bg-warning-50 p-2 rounded">
                📅 Se suma a gastos futuros (pesos o dólares)
              </p>
            )}
          </div>
        </div>
        {/* Payment Type */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Forma de Pago
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                handleInputChange('paymentType', PAYMENT_TYPES.ONE_TIME);
                setShowCalculator(false);
              }}
              className={`
                p-3 rounded-lg border-2 transition-all text-center
                ${formData.paymentType === PAYMENT_TYPES.ONE_TIME 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              1 Pago
            </button>
            <button
              type="button"
              onClick={toggleCalculator}
              className={`
                flex items-center justify-center p-3 rounded-lg border-2 transition-all
                ${formData.paymentType === PAYMENT_TYPES.INSTALLMENTS 
                  ? 'border-primary-500 bg-primary-50 text-primary-700' 
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <Calculator size={18} className="mr-2" />
              Cuotas
            </button>
          </div>
        </div>

        {/* Amount Input */}
        {formData.paymentType === PAYMENT_TYPES.ONE_TIME && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
              Monto ({formData.currency}) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {formData.currency === CURRENCIES.USD ? 'US$' : '$'}
              </span>
              <input
                type="number"
                id="amount"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                placeholder="0"
                className={`w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg font-medium ${
                  formData.currency === CURRENCIES.USD ? 'pl-12' : 'pl-8'
                }`}
                min="0"
                step="1"
                required
              />
            </div>
          </div>
        )}

        {/* Installment Calculator */}
        {showCalculator && formData.paymentType === PAYMENT_TYPES.INSTALLMENTS && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Calculadora de Cuotas
            </h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="totalAmount" className="block text-xs text-gray-600 mb-1">
                  Monto Total ({formData.currency}) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    {formData.currency === CURRENCIES.USD ? 'US$' : '$'}
                  </span>
                  <input
                    type="number"
                    id="totalAmount"
                    value={formData.installments.amount}
                    onChange={(e) => handleInstallmentChange('amount', e.target.value)}
                    placeholder="0"
                    className={`w-full pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      formData.currency === CURRENCIES.USD ? 'pl-12' : 'pl-8'
                    }`}
                    min="0"
                    step="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="installmentCount" className="block text-xs text-gray-600 mb-1">
                  Cantidad de Cuotas
                </label>
                <select
                  id="installmentCount"
                  value={formData.installments.total}
                  onChange={(e) => handleInstallmentChange('total', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {[2,3,4,5,6,7,8,9,10,11,12,18,24].map(num => (
                    <option key={num} value={num}>{num} cuotas</option>
                  ))}
                </select>
              </div>

              {formData.installments.amount > 0 && (
                <div className="bg-primary-50 rounded-lg p-3 border border-primary-200">
                  <p className="text-sm text-primary-800">
                    <span className="font-medium">Cuota mensual: </span>
                    {formData.currency === CURRENCIES.USD 
                      ? `US$${calculateInstallmentAmount().toFixed(2)}`
                      : formatCurrency(calculateInstallmentAmount())
                    }
                  </p>
                  <p className="text-xs text-primary-600 mt-1">
                    Total: {formData.currency === CURRENCIES.USD 
                      ? `US$${parseFloat(formData.installments.amount).toFixed(2)}`
                      : formatCurrency(parseFloat(formData.installments.amount))
                    } en {formData.installments.total} cuotas
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-success-500 text-white py-4 px-6 rounded-xl font-medium text-lg hover:bg-success-600 transition-colors flex items-center justify-center shadow-lg"
          >
            <Save size={20} className="mr-2" />
            Guardar Gasto
          </button>
        </div>
      </form>
    </div>
  );
};

export default MobileExpenseForm;