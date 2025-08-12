import React from 'react';
import { Home, Plus, List, BarChart3, CreditCard } from 'lucide-react';
import { VIEW_TYPES } from '../utils/constants.js';

const MobileNavigation = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: VIEW_TYPES.HOME, icon: Home, label: 'Inicio' },
    { id: VIEW_TYPES.ADD_EXPENSE, icon: Plus, label: 'Agregar' },
    { id: VIEW_TYPES.CURRENT_EXPENSES, icon: List, label: 'Gastos' },
    { id: VIEW_TYPES.OVERVIEW, icon: BarChart3, label: 'Resumen' },
    { id: VIEW_TYPES.CREDIT_CARDS, icon: CreditCard, label: 'Tarjetas' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ id, icon: Icon, label }) => {
          const isActive = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onViewChange(id)}
              className={`
                flex flex-col items-center justify-center p-2 rounded-lg transition-all
                min-h-[44px] min-w-[44px] flex-1 max-w-[80px]
                ${isActive 
                  ? 'bg-primary-50 text-primary-600' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <Icon size={20} className="mb-1" />
              <span className="text-xs font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;