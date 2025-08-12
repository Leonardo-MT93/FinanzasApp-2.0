import React, { useState } from 'react';
import { Plus, CreditCard, Trash2, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';

const CreditCardManager = ({ creditCards, onAddCard, onDeleteCard }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    closingDay: 1,
    closingMonth: new Date().getMonth(),
    paymentDay: 20,
    paymentMonth: new Date().getMonth()
  });

  const getMonthName = (monthIndex) => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[monthIndex];
  };

  const checkCardStatus = (card) => {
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
        return { 
          status: 'expired', 
          message: 'Vencida', 
          color: 'error',
          bgColor: 'bg-error-50',
          borderColor: 'border-error-200',
          textColor: 'text-error-800',
          days: currentDay - cardWithDefaults.paymentDay 
        };
      }
    } 
    // Si el mes de vencimiento ya pasó este año, calcular para el próximo año
    else if (currentMonth > cardWithDefaults.paymentMonth) {
      paymentDate = new Date(currentYear + 1, cardWithDefaults.paymentMonth, cardWithDefaults.paymentDay);
    }
    // Si el mes de vencimiento aún no llega este año, mantener este año
    
    const daysUntilPayment = Math.ceil((paymentDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilPayment === 0) {
      return { 
        status: 'today', 
        message: 'Vence hoy', 
        color: 'warning',
        bgColor: 'bg-warning-50',
        borderColor: 'border-warning-200',
        textColor: 'text-warning-800',
        days: 0 
      };
    } else if (daysUntilPayment <= 3) {
      return { 
        status: 'soon', 
        message: `${daysUntilPayment} días`, 
        color: 'warning',
        bgColor: 'bg-warning-50',
        borderColor: 'border-warning-200',
        textColor: 'text-warning-800',
        days: daysUntilPayment 
      };
    } else {
      return { 
        status: 'valid', 
        message: `${daysUntilPayment} días`, 
        color: 'success',
        bgColor: 'bg-success-50',
        borderColor: 'border-success-200',
        textColor: 'text-success-800',
        days: daysUntilPayment 
      };
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Por favor ingresa el nombre de la tarjeta');
      return;
    }

    // Validar que el vencimiento sea posterior al cierre
    const closingDate = new Date(2024, formData.closingMonth, formData.closingDay);
    const paymentDate = new Date(2024, formData.paymentMonth, formData.paymentDay);
    
    if (paymentDate <= closingDate) {
      alert('La fecha de vencimiento debe ser posterior a la fecha de cierre');
      return;
    }

    const newCard = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      closingDay: parseInt(formData.closingDay),
      closingMonth: parseInt(formData.closingMonth),
      paymentDay: parseInt(formData.paymentDay),
      paymentMonth: parseInt(formData.paymentMonth),
      createdAt: new Date().toISOString()
    };

    onAddCard(newCard);
    setFormData({ 
      name: '', 
      closingDay: 1, 
      closingMonth: new Date().getMonth(),
      paymentDay: 20,
      paymentMonth: new Date().getMonth()
    });
    setShowForm(false);
  };

  const handleDelete = (cardId) => {
    onDeleteCard(cardId);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Mis Tarjetas</h1>
              <p className="text-sm text-gray-500 mt-1">
                Gestiona las fechas de cierre y vencimiento
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors flex items-center text-sm font-medium"
            >
              <Plus size={16} className="mr-1" />
              Agregar
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {/* Add Card Form */}
        {showForm && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="cardName" className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de la Tarjeta
                </label>
                <input
                  type="text"
                  id="cardName"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: mastercard black"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  required
                />
              </div>

              {/* Fecha de Cierre */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Cierre
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="closingDay" className="block text-xs text-gray-500 mb-1">
                      Día
                    </label>
                    <select
                      id="closingDay"
                      value={formData.closingDay}
                      onChange={(e) => setFormData(prev => ({ ...prev, closingDay: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="closingMonth" className="block text-xs text-gray-500 mb-1">
                      Mes
                    </label>
                    <select
                      id="closingMonth"
                      value={formData.closingMonth}
                      onChange={(e) => setFormData(prev => ({ ...prev, closingMonth: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i}>{getMonthName(i)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Fecha de Vencimiento */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Vencimiento
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="paymentDay" className="block text-xs text-gray-500 mb-1">
                      Día
                    </label>
                    <select
                      id="paymentDay"
                      value={formData.paymentDay}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentDay: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="paymentMonth" className="block text-xs text-gray-500 mb-1">
                      Mes
                    </label>
                    <select
                      id="paymentMonth"
                      value={formData.paymentMonth}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentMonth: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i}>{getMonthName(i)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Vista previa:</span> Cierra el {formData.closingDay} de {getMonthName(formData.closingMonth)} y vence el {formData.paymentDay} de {getMonthName(formData.paymentMonth)}
                </p>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-success-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-success-600 transition-colors"
                >
                  Agregar Tarjeta
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Cards List */}
        {creditCards.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay tarjetas registradas
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              Agrega tus tarjetas de crédito para recibir alertas de vencimiento
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-primary-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-600 transition-colors"
            >
              Agregar Primera Tarjeta
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {creditCards.map(card => {
              const status = checkCardStatus(card);

              return (
                <div key={card.id} className={`rounded-xl p-4 border-l-4 ${status.bgColor} ${status.borderColor.replace('border-', 'border-l-')}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 mb-1">
                        {card.name}
                      </h3>
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center">
                          <Calendar size={12} className="mr-1" />
                          <span>Vence: {card.paymentDay ?? card.expirationDay} de {getMonthName(card.paymentMonth ?? card.expirationMonth ?? new Date().getMonth())}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-3 h-3 mr-1"></span>
                          <span>Cierra: {card.closingDay ?? 1} de {getMonthName(card.closingMonth ?? new Date().getMonth())}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.textColor}`}>
                        {status.status === 'expired' && <AlertTriangle size={12} className="mr-1" />}
                        {status.status === 'today' && <AlertTriangle size={12} className="mr-1" />}
                        {status.status === 'soon' && <AlertTriangle size={12} className="mr-1" />}
                        {status.status === 'valid' && <CheckCircle size={12} className="mr-1" />}
                        {status.message}
                      </div>

                      <button
                        onClick={() => handleDelete(card.id)}
                        className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info */}
        <div className="bg-primary-50 rounded-xl p-4 border border-primary-200">
          <h3 className="text-sm font-medium text-primary-800 mb-2">
            💡 Sistema de Colores
          </h3>
          <ul className="text-sm text-primary-700 space-y-1">
            <li>• <span className="text-success-600 font-medium">Verde</span>: Más de 3 días para el vencimiento</li>
            <li>• <span className="text-warning-600 font-medium">Amarillo</span>: Vence en 1-3 días o vence hoy</li>
            <li>• <span className="text-error-600 font-medium">Rojo</span>: Ya venció</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CreditCardManager;