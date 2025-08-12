const STORAGE_KEY = 'expense-tracker-data';

export const getInitialState = () => {
  const now = new Date();
  return {
    currentMonth: {
      month: now.getMonth(),
      year: now.getFullYear(),
      salary: 0,
      currentExpenses: [],
      futureExpenses: [],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    history: [],
    creditCards: [],
    userProfile: {
      name: '',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  };
};

export const saveToLocalStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const loadFromLocalStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      
      // Ensure userProfile exists for backward compatibility
      if (!parsed.userProfile) {
        parsed.userProfile = {
          name: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }
      
      // Ensure the current month matches the actual current month
      const now = new Date();
      if (parsed.currentMonth.month !== now.getMonth() || 
          parsed.currentMonth.year !== now.getFullYear()) {
        // Move current month to history and create new current month
        parsed.history.push(parsed.currentMonth);
        parsed.currentMonth = {
          month: now.getMonth(),
          year: now.getFullYear(),
          salary: 0,
          currentExpenses: [],
          futureExpenses: [],
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        };
      }
      
      // Migrate old expenses structure if needed
      if (parsed.currentMonth.expenses && !parsed.currentMonth.currentExpenses) {
        parsed.currentMonth.currentExpenses = parsed.currentMonth.expenses || [];
        parsed.currentMonth.futureExpenses = [];
        delete parsed.currentMonth.expenses;
      }
      
      return parsed;
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
  return getInitialState();
};

export const exportToJSON = (data) => {
  const dataStr = JSON.stringify(data, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `expense-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};

export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};