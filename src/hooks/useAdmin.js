import { useContext } from 'react';
import { AdminContext } from '../context/AppContext';

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AppProvider');
  }
  return context;
};
