import { useContext } from 'react';
import { LayoutContext, type LayoutContextValue } from '@/src/contexts/LayoutContext';

export function useSidebar(): LayoutContextValue {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useSidebar must be used within a LayoutProvider');
  }
  return context;
}
