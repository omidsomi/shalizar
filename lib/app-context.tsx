import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  fetchAll,
  getStoredPassword,
  setStoredPassword,
  computeBalances,
} from './data';
import type { Expense, Owner, OwnerBalance, Payment, Period } from './types';

interface AppState {
  authReady: boolean;
  authed: boolean;
  hasPassword: boolean;
  login: (password: string) => Promise<string | null>;
  logout: () => void;
  changePassword: (p: string) => Promise<void>;
  owners: Owner[];
  periods: Period[];
  expenses: Expense[];
  payments: Payment[];
  dataLoading: boolean;
  reload: () => Promise<void>;
  allBalances: OwnerBalance[];
  totalArea: number;
  totalExpenses: number;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const totals = useMemo(
    () => computeBalances(owners, payments, expenses),
    [owners, payments, expenses]
  );

  useEffect(() => {
    (async () => {
      try {
        const stored = await getStoredPassword();
        setHasPassword(!!stored);
      } catch {
        setHasPassword(false);
      } finally {
        setAuthReady(true);
      }
    })();
  }, []);

  const reload = useCallback(async () => {
    setDataLoading(true);
    try {
      const data = await fetchAll();
      setOwners(data.owners);
      setPeriods(data.periods);
      setExpenses(data.expenses);
      setPayments(data.payments);
    } finally {
      setDataLoading(false);
    }
  }, []);

  const login = useCallback(
    async (password: string): Promise<string | null> => {
      try {
        const stored = await getStoredPassword();
        if (stored) {
          if (stored !== password) return 'رمز عبور اشتباه است.';
        } else {
          await setStoredPassword(password);
          setHasPassword(true);
        }
        setAuthed(true);
        await reload();
        return null;
      } catch {
        return 'خطا در برقراری ارتباط با سرور.';
      }
    },
    [reload]
  );

  const logout = useCallback(() => setAuthed(false), []);

  const changePassword = useCallback(async (p: string) => {
    await setStoredPassword(p);
    setHasPassword(true);
  }, []);

  return (
    <Ctx.Provider
      value={{
        authReady,
        authed,
        hasPassword,
        login,
        logout,
        changePassword,
        owners,
        periods,
        expenses,
        payments,
        dataLoading,
        reload,
        allBalances: totals.balances,
        totalArea: totals.totalArea,
        totalExpenses: totals.totalExpenses,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
