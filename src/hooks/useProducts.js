import { useContext } from 'react';
import { ProductContext } from '../context/AppContext';

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within an AppProvider');
  }
  return context;
};
