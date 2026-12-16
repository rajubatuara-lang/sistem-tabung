import { createContext, useContext } from 'react';
import type { PageKey } from './AppRoutes';

interface PageContextValue {
  setPage: (p: PageKey) => void;
}

export const PageContext = createContext<PageContextValue | undefined>(undefined);

export function PageProvider({ setPage, children }: { setPage: (p: PageKey) => void; children: React.ReactNode }) {
  return <PageContext.Provider value={{ setPage }}>{children}</PageContext.Provider>;
}

export function usePage() {
  const ctx = useContext(PageContext);
  if (!ctx) throw new Error('usePage must be used inside PageProvider');
  return ctx;
}
