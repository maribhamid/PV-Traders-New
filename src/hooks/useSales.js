import { useContext } from 'react';
import { SalesContext } from '../context/AppContext';

export const useSales = () => {
  const context = useContext(SalesContext);
  if (!context) {
    throw new Error('useSales must be used within an AppProvider');
  }
  return context;
};
