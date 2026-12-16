// Tipos do módulo Transactions (backend).
// Despesas, receitas e relatórios são visões sobre a mesma tabela
// `transactions`; este módulo concentra o acesso e as regras comuns.

export interface TransactionRecord {
  id: string;
  userId: string;
  description: string;
  amount: number;
  type: number;
  date: string; // YYYY-MM-DD
  notes?: string;
  category: number;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  type?: number;
  category?: number;
}

export interface ListTransactionsQuery extends TransactionFilters {
  page?: number;
  limit?: number;
}

export interface PaginatedTransactions {
  items: TransactionRecord[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateTransactionData {
  description: string;
  amount: number;
  type: number;
  date: string;
  notes?: string;
  category: number;
}

export type UpdateTransactionData = Partial<CreateTransactionData>;

export interface TransactionSummary {
  income: number;
  expense: number;
  balance: number;
}
