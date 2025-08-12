import React, { useState } from 'react';
import { Check, DollarSign, User, Edit3 } from 'lucide-react';
import { formatCurrency } from '../utils/calculations.js';

const MobileSalaryForm = ({ currentSalary, userProfile, onSalaryUpdate, onUserNameUpdate }) => {
  const [salary, setSalary] = useState(currentSalary.toString());
  const [userName, setUserName] = useState(userProfile?.name || '');
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  const handleSalarySubmit = (e) => {
    e.preventDefault();
    const numericSalary = parseFloat(salary) || 0;
    onSalaryUpdate(numericSalary);
    setIsEditingSalary(false);
  };

  const handleNameSubmit = (e) => {
    e.preventDefault();
    onUserNameUpdate(userName.trim());
    setIsEditingName(false);
  };

  const handleSalaryInputChange = (e) => {
    const value = e.target.value.replace(/[^\d]/g, '');
    setSalary(value);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Configuración</h1>
          <p className="text-sm text-gray-500 mt-1">
            Configura tu perfil y sueldo mensual
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-6">
        {/* User Profile Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                <User size={20} className="text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Mi Perfil</h2>
                <p className="text-sm text-gray-500">Personaliza tu experiencia</p>
              </div>
            </div>
            <button
              onClick={() => setIsEditingName(true)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Edit3 size={18} />
            </button>
          </div>

          {isEditingName ? (
            <form onSubmit={handleNameSubmit} className="space-y-4">
              <div>
                <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-2">
                  Tu Nombre
                </label>
                <input
                  type="text"
                  id="userName"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Ej: Aldana"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  autoFocus
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-success-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-success-600 transition-colors flex items-center justify-center"
                >
                  <Check size={16} className="mr-2" />
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserName(userProfile?.name || '');
                    setIsEditingName(false);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 mb-2">
                {userProfile?.name && userProfile.name.trim() ? userProfile.name : 'Sin nombre'}
              </p>
              <p className="text-sm text-gray-500">
                {userProfile?.name && userProfile.name.trim() 
                  ? 'Este nombre aparecerá en el título principal' 
                  : 'Agrega tu nombre para personalizar la app'
                }
              </p>
            </div>
          )}
        </div>

        {/* Salary Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center mr-4">
                <DollarSign size={20} className="text-success-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Sueldo Mensual</h2>
                <p className="text-sm text-gray-500">Para calcular tu dinero disponible</p>
              </div>
            </div>
            <button
              onClick={() => setIsEditingSalary(true)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Edit3 size={18} />
            </button>
          </div>

          {isEditingSalary ? (
            <form onSubmit={handleSalarySubmit} className="space-y-4">
              <div>
                <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-2">
                  Sueldo (ARS)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <input
                    type="text"
                    id="salary"
                    value={salary}
                    onChange={handleSalaryInputChange}
                    placeholder="0"
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg font-medium"
                    autoFocus
                  />
                </div>
                {salary && (
                  <p className="mt-2 text-sm text-gray-600">
                    Vista previa: {formatCurrency(parseFloat(salary) || 0)}
                  </p>
                )}
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-success-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-success-600 transition-colors flex items-center justify-center"
                >
                  <Check size={20} className="mr-2" />
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSalary(currentSalary.toString());
                    setIsEditingSalary(false);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900 mb-2">
                {formatCurrency(currentSalary)}
              </p>
              <p className="text-sm text-gray-500">
                Sueldo mensual actual
              </p>
            </div>
          )}
        </div>

        {/* Preview Section */}
        {userProfile?.name && userProfile.name.trim() && (
          <div className="bg-primary-50 rounded-xl p-4 border border-primary-200">
            <h3 className="text-sm font-medium text-primary-800 mb-2">
              📱 Vista Previa del Título
            </h3>
            <p className="text-lg font-bold text-primary-900">
              Control de Gastos - {userProfile.name}
            </p>
            <p className="text-sm text-primary-700 mt-1">
              Así se verá en la pantalla principal
            </p>
          </div>
        )}

        {/* Tips */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-800 mb-2">💡 Consejos</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• <strong>Nombre:</strong> Aparecerá en el título principal de la app</li>
            <li>• <strong>Sueldo:</strong> Incluye tu sueldo neto (después de descuentos)</li>
            <li>• Si tienes ingresos variables, usa un promedio mensual</li>
            <li>• Puedes actualizar ambos datos cuando quieras</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MobileSalaryForm;