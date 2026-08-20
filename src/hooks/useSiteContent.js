import { useContext } from 'react';
import { ContentContext } from '../context/AppContext';

export const useSiteContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useSiteContent must be used within an AppProvider');
  }
  return context;
};
