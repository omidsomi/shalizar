import { supabase } from './supabase';
import type { Expense, Owner, OwnerBalance, Payment, Period } from './types';

export const PASSWORD_KEY = 'shalizarpwd';

export async function getStoredPassword(): Promise<string | null> {
  const { data } = await supabase
    .from('settings')
    .select('value')
    .eq('key', PASSWORD_KEY)
    .maybeSingle();
  if (data && typeof data.value?.hash === 'string') return data.value.hash as string;
  return null;
}

export async function setStoredPassword(hash: string) {
  const { error } = await supabase
    .from('settings')
    .upsert({ key: PASSWORD_KEY, value: { hash } });
  if (error) throw error;
}

export async function fetchAll(): Promise<{
  owners: Owner[];
  periods: Period[];
  expenses: Expense[];
  payments: Payment[];
}> {
  const [ownersRes, periodsRes, expensesRes, paymentsRes] = await Promise.all([
    supabase.from('owners').select('*').order('created_at'),
    supabase.from('periods').select('*').order('created_at', { ascending: false }),
    supabase.from('expenses').select('*').order('expense_date'),
    supabase.from('payments').select('*').order('paid_at'),
  ]);
  const err = ownersRes.error || periodsRes.error || expensesRes.error || paymentsRes.error;
  if (err) throw err;
  return {
    owners: ownersRes.data as Owner[],
    periods: periodsRes.data as Period[],
    expenses: expensesRes.data as Expense[],
    payments: paymentsRes.data as Payment[],
  };
}

export function computeBalances(
  owners: Owner[],
  payments: Payment[],
  expenses: Expense[]
): { balances: OwnerBalance[]; totalArea: number; totalExpenses: number } {
  const totalArea = owners.reduce((s, o) => s + Number(o.plot_area), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const balances = owners.map((owner) => {
    const ownPayments = payments.filter((p) => p.owner_id === owner.id);
    const paid = ownPayments.reduce((s, p) => s + Number(p.amount), 0);
    const sharePercent = totalArea > 0 ? Number(owner.plot_area) / totalArea : 0;
    const totalShare = Math.round(totalExpenses * sharePercent);
    return {
      owner,
      sharePercent,
      totalShare,
      paid,
      balance: totalShare - paid,
      payments: ownPayments,
    };
  });
  return { balances, totalArea, totalExpenses };
}

export function computePeriodBalances(
  owners: Owner[],
  expenses: Expense[],
  payments: Payment[]
): { balances: OwnerBalance[]; totalArea: number; totalExpenses: number } {
  const totalArea = owners.reduce((s, o) => s + Number(o.plot_area), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const balances = owners.map((owner) => {
    const ownPayments = payments.filter((p) => p.owner_id === owner.id);
    const paid = ownPayments.reduce((s, p) => s + Number(p.amount), 0);
    const sharePercent = totalArea > 0 ? Number(owner.plot_area) / totalArea : 0;
    const totalShare = Math.round(totalExpenses * sharePercent);
    return {
      owner,
      sharePercent,
      totalShare,
      paid,
      balance: totalShare - paid,
      payments: ownPayments,
    };
  });
  return { balances, totalArea, totalExpenses };
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(dateStr + 'T00:00:00'));
  } catch {
    return dateStr;
  }
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat('fa-IR').format(Math.round(n)) + ' تومان';
}
