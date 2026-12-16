// Geração das parcelas de um parcelamento (função pura, sem acesso a dados).

import { addMonths } from '@/backend/shared/dates';
import { ValidationError } from '@/backend/shared/errors';
import type { CreateParcelamentoDto, ParcelaGerada } from './parcelamentos.types';

// Uma parcela por mês a partir de startDate. O valor é dividido em centavos
// e a sobra da divisão vai para a última parcela, de modo que a soma das
// parcelas seja exatamente o valor total.
export function buildSchedule(
  data: Pick<CreateParcelamentoDto, 'description' | 'totalAmount' | 'totalInstallments' | 'startDate'>
): ParcelaGerada[] {
  const { description, totalInstallments, startDate } = data;
  const totalCents = Math.round(data.totalAmount * 100);
  const baseCents = Math.floor(totalCents / totalInstallments);
  if (baseCents < 1) {
    throw new ValidationError('O valor total é baixo demais para o número de parcelas');
  }
  const remainderCents = totalCents - baseCents * totalInstallments;

  return Array.from({ length: totalInstallments }, (_, index) => {
    const isLast = index === totalInstallments - 1;
    return {
      description: `${description} (${index + 1}/${totalInstallments})`,
      amount: (baseCents + (isLast ? remainderCents : 0)) / 100,
      date: addMonths(startDate, index),
    };
  });
}
