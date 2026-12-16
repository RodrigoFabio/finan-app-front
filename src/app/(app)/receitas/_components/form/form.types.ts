import type { Receita } from '@/backend/modules/receitas';

export interface FormReceitaProps {
  receita?: Receita;
  isEditMode?: boolean;
}
