import { createContext, useContext } from 'react';

interface TxModalContextValue {
  openModal: (type: 'income' | 'expense') => void;
}

export const TransactionModalContext = createContext<TxModalContextValue | undefined>(undefined);

export function TransactionModalProvider({
  openModal,
  children,
}: {
  openModal: (type: 'income' | 'expense') => void;
  children: React.ReactNode;
}) {
  return (
    <TransactionModalContext.Provider value={{ openModal }}>
      {children}
    </TransactionModalContext.Provider>
  );
}

export function useTxModal() {
  const ctx = useContext(TransactionModalContext);
  if (!ctx) throw new Error('useTxModal must be used inside TransactionModalProvider');
  return ctx;
}
