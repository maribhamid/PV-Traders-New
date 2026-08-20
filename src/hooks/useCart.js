import { useContext } from 'react';
import { CartContext } from '../context/AppContext';

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within an AppProvider');
  }
  return context;
};
