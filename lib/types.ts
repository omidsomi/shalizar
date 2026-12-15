export interface Owner {
  id: string;
  full_name: string;
  phone: string | null;
  plot_area: number;
  notes: string | null;
  created_at: string;
}

export interface Period {
  id: string;
  title: string;
  start_date: string | null;
  end_date: string | null;
  is_closed: boolean;
  notes: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  period_id: string;
  title: string;
  category: string;
  amount: number;
  expense_date: string;
  notes: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  period_id: string;
  owner_id: string;
  amount: number;
  paid_at: string;
  description: string | null;
  created_at: string;
}

export interface OwnerBalance {
  owner: Owner;
  sharePercent: number;
  totalShare: number;
  paid: number;
  balance: number;
  payments: Payment[];
}
