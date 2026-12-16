// Tipos do módulo Parcelamentos (backend)

export type ParcelamentoStatus = 'active' | 'completed' | 'cancelled';

export interface Parcelamento {
  id: string;
  userId: string;
  description: string;
  totalAmount: number;
  totalInstallments: number;
  startDate: string;
  category: number;
  status: ParcelamentoStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParcelamentoDto {
  description: string;
  totalAmount: number;
  totalInstallments: number;
  startDate: string; // YYYY-MM-DD
  category: number;
}

export interface UpdateParcelamentoDto {
  description?: string;
  totalAmount?: number;
  totalInstallments?: number;
  startDate?: string;
  category?: number;
}

// Uma parcela gerada a partir do parcelamento (vira uma despesa).
export interface ParcelaGerada {
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
}
