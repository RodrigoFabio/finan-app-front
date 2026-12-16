import type { Parcelamento } from '@/backend/modules/parcelamentos/parcelamentos.types';

export interface FormParcelamentoProps {
  parcelamento?: Parcelamento;
  isEditMode?: boolean;
}
