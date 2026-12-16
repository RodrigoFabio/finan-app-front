import type { Assinatura } from '@/backend/modules/assinaturas/assinaturas.types';

export interface FormAssinaturaProps {
  assinatura?: Assinatura;
  isEditMode?: boolean;
}
