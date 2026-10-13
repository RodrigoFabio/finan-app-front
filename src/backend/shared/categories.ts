// Tipos e categorias de transação — valores persistidos como Int no banco
// (ver src/backend/prisma/schema.prisma).

export enum TransactionType {
  EXPENSE = 1,
  INCOME = 2,
}

export enum ExpenseCategory {
  ALIMENTACAO = 1,
  SAUDE = 2,
  COMBUSTIVEL = 3,
  FARMACIA = 4,
  TRANSPORTE = 5,
  MORADIA = 6,
  LAZER = 7,
  EDUCACAO = 8,
  ACESSORIOS = 9,
  ROUPAS = 10,
  OUTROS = 99,
}

export enum IncomeCategory {
  SALARIO_FIXO = 1,
  RENDA_EXTRA = 2,
  DIVIDENDOS = 3,
  BONUS = 4,
  OUTROS = 99,
}

const EXPENSE_VALUES = Object.values(ExpenseCategory).filter((v) => typeof v === 'number') as number[];
const INCOME_VALUES = Object.values(IncomeCategory).filter((v) => typeof v === 'number') as number[];

export function validateCategory(type: number, category: number): boolean {
  if (type === TransactionType.EXPENSE) return EXPENSE_VALUES.includes(category);
  if (type === TransactionType.INCOME) return INCOME_VALUES.includes(category);
  return false;
}
