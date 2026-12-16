import type { Despesa } from '@/backend/modules/despesas/despesas.types';

export interface FormDespesaProps {
  despesa?: Despesa;
  isEditMode?: boolean;
}
