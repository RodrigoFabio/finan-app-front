import type { Receita } from '@/backend/modules/receitas/receitas.types';

export interface FormReceitaProps {
  receita?: Receita;
  isEditMode?: boolean;
}
