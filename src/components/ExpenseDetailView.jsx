import React, { useState, useEffect } from 'react';
import { ArrowLeft, Edit2, Trash2, Save, X, Calendar, Tag, User, Users, CreditCard, Banknote } from 'lucide-react';
import { formatCurrency, formatDate, calculateInstallmentProgress, formatCurrencyByType } from '../utils/calculations.js';
import { EXPENSE_CATEGORIES, EXPENSE_TYPES, PAYMENT_TYPES, CURRENCIES } from '../utils/constants.js';

const ExpenseDetailView = ({ expense, onBack, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...expense });
  const [currentExpense, setCurrentExpense] = useState(expense);

  // Actualizar el estado local cuando cambie el expense prop
  useEffect(() => {
    setCurrentExpense(expense);
  }, [expense]);

  const installmentProgress = calculateInstallmentProgress(currentExpense.installments);

  const handleSave = () => {
    onUpdate(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({ ...currentExpense });
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete(currentExpense.id);
    onBack();
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const adjustInstallment = (direction) => {
    const current = currentExpense.installments.current;
    const total = currentExpense.installments.total;
    
    let newCurrent = current;
    
    if (direction === 'up' && current < total) {
      newCurrent = current + 1;
    } else if (direction === 'down' && current > 1) {
      newCurrent = current - 1;
    }
    
    // Solo actualizar si hay cambio
    if (newCurrent !== current) {
      const updatedExpense = {
        ...currentExpense,
        installments: {
          ...currentExpense.installments,
          current: newCurrent
        }
      };
      
      // Actualizar estado local inmediatamente para UI responsiva
      setCurrentExpense(updatedExpense);
      
      // Actualizar en el estado global
      onUpdate(updatedExpense);
    }
  };

  // Funciones específicas para cada botón
  const handlePreviousInstallment = () => {
    adjustInstallment('down');
  };

  const handleNextInstallment = () => {
    adjustInstallment('up');
  };

  if (isEditing) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button onClick={handleCancel} className="mr-3 p-1">
                  <X size={20} className="text-gray-600" />
                </button>
                <h1 className="text-xl font-semibold text-gray-900">Editar Gasto</h1>
              </div>
              <button
                onClick={handleSave}
                className="bg-primary-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors flex items-center"
              >
                <Save size={16} className="mr-2" />
                Guardar
              </button>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="flex-1 px-4 py-4 space-y-4">
          {/* Description */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <input
              type="text"
              value={editData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notas
            </label>
            <textarea
              value={editData.notes || ''}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
            />
          </div>

          {/* Amount */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monto (ARS)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                $
              </span>
              <input
                type="number"
                value={editData.amount}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                min="0"
                step="1"
              />
            </div>
          </div>

          {/* Category */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría
            </label>
            <select
              value={editData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {EXPENSE_CATEGORIES.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Type */}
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
                  ${editData.type === EXPENSE_TYPES.INDIVIDUAL 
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
                  ${editData.type === EXPENSE_TYPES.COUPLE 
                    ? 'border-primary-500 bg-primary-50 text-primary-700' 
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }
                `}
              >
                <Users size={18} className="mr-2" />
                Pareja
              </button>
            </div>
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
            <div className="flex items-center">
              <button onClick={onBack} className="mr-3 p-1">
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Detalle del Gasto</h1>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={handleDelete}
                className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {/* Main Info */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {currentExpense.description}
            </h2>
            <p className="text-3xl font-bold text-primary-600">
              {formatCurrencyByType(currentExpense.amount, currentExpense.currency)}
            </p>
            {currentExpense.installments && (
              <p className="text-sm text-gray-500 mt-1">
                Cuota mensual • Total: {formatCurrencyByType(currentExpense.installments.totalAmount, currentExpense.currency)}
              </p>
            )}
          </div>

          {currentExpense.notes && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm text-gray-600">{currentExpense.notes}</p>
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalles</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <Tag size={18} className="text-gray-500 mr-3" />
              <div>
                <p className="text-xs text-gray-500">Categoría</p>
                <p className="text-sm font-medium text-gray-900">{currentExpense.category}</p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <Calendar size={18} className="text-gray-500 mr-3" />
              <div>
                <p className="text-xs text-gray-500">Fecha</p>
                <p className="text-sm font-medium text-gray-900">{formatDate(currentExpense.date)}</p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-lg mr-3">
                {currentExpense.currency === CURRENCIES.USD ? '🇺🇸' : '🇦🇷'}
              </span>
              <div>
                <p className="text-xs text-gray-500">Moneda</p>
                <p className="text-sm font-medium text-gray-900">
                  {currentExpense.currency === CURRENCIES.USD ? 'Dólares (USD)' : 'Pesos (ARS)'}
                </p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              {currentExpense.type === 'couple' ? (
                <Users size={18} className="text-gray-500 mr-3" />
              ) : (
                <User size={18} className="text-gray-500 mr-3" />
              )}
              <div>
                <p className="text-xs text-gray-500">Tipo</p>
                <p className="text-sm font-medium text-gray-900">
                  {currentExpense.type === 'couple' ? 'Pareja' : 'Individual'}
                </p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              {currentExpense.paymentType === 'installments' ? (
                <CreditCard size={18} className="text-gray-500 mr-3" />
              ) : (
                <Banknote size={18} className="text-gray-500 mr-3" />
              )}
              <div>
                <p className="text-xs text-gray-500">Pago</p>
                <p className="text-sm font-medium text-gray-900">
                  {currentExpense.paymentType === 'installments' ? 'Cuotas' : '1 Pago'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Installment Progress - ACTUALIZACIÓN EN TIEMPO REAL */}
        {currentExpense.installments && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Progreso de Cuotas</h3>
            
            <div className="space-y-4">
              {/* Progress Display */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    Cuota {currentExpense.installments.current} de {currentExpense.installments.total}
                  </span>
                  <span className="text-gray-600">
                    {Math.round((currentExpense.installments.current / currentExpense.installments.total) * 100)}% completado
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-primary-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${Math.round((currentExpense.installments.current / currentExpense.installments.total) * 100)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>Iniciado: {formatDate(currentExpense.installments.startDate)}</span>
                  <span>
                    {currentExpense.installments.current >= currentExpense.installments.total ? 'Completado' : 
                     `${currentExpense.installments.total - currentExpense.installments.current} cuotas restantes`}
                  </span>
                </div>
              </div>

              {/* Quick Actions - CON FEEDBACK VISUAL MEJORADO */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handlePreviousInstallment}
                  disabled={currentExpense.installments.current <= 1}
                  className={`
                    py-3 px-3 rounded-lg text-sm font-medium transition-all duration-200 touch-manipulation
                    ${currentExpense.installments.current <= 1 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300 active:scale-95'
                    }
                  `}
                >
                  ← Cuota Anterior
                </button>
                <button
                  onClick={handleNextInstallment}
                  disabled={currentExpense.installments.current >= currentExpense.installments.total}
                  className={`
                    py-3 px-3 rounded-lg text-sm font-medium transition-all duration-200 touch-manipulation
                    ${currentExpense.installments.current >= currentExpense.installments.total 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-primary-100 text-primary-700 hover:bg-primary-200 active:bg-primary-300 active:scale-95'
                    }
                  `}
                >
                  Cuota Siguiente →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Impact on Budget */}
        {currentExpense.type === 'couple' && (
          <div className="bg-primary-50 rounded-xl p-4 border border-primary-200">
            <h3 className="text-sm font-medium text-primary-800 mb-2">
              💡 Impacto en tu presupuesto
            </h3>
            <p className="text-sm text-primary-700">
              Como es un gasto de pareja, solo se descuenta {formatCurrencyByType(currentExpense.amount / 2, currentExpense.currency)} 
              de tu presupuesto (50% del total: {formatCurrencyByType(currentExpense.amount, currentExpense.currency)})
            </p>
          </div>
        )}

        {/* Installment Tips */}
        {currentExpense.paymentType === 'installments' && (
          <div className="bg-warning-50 rounded-xl p-4 border border-warning-200">
            <h3 className="text-sm font-medium text-warning-800 mb-2">
              💳 Gestión de Cuotas
            </h3>
            <ul className="text-sm text-warning-700 space-y-1">
              <li>• Usa "Cuota Siguiente →" cuando pagues una cuota</li>
              <li>• El progreso se actualiza instantáneamente</li>
              <li>• Las cuotas completadas no se eliminan con "Reiniciar Mes"</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseDetailView;