import type { Parcelamento } from '@/backend/modules/parcelamentos';

export interface FormParcelamentoProps {
  parcelamento?: Parcelamento;
  isEditMode?: boolean;
}
