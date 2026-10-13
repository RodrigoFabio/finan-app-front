import type { Despesa } from '@/backend/modules/despesas';

export interface FormDespesaProps {
  despesa?: Despesa;
  isEditMode?: boolean;
}
