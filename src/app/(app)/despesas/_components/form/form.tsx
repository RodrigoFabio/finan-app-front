"use client";

import { useRouter } from 'next/navigation';
import { useForm , Resolver} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InputControlled, SelectControlled } from '@/components/ui/controlled';
import DatePickerControlled from '@/app/_components/DatePickerControlled';
import FormActions from '@/app/_components/FormActions';
import { despesasService } from '@/backend/modules/despesas';
import { UnauthorizedError } from '@/backend/shared';
import { useAuth } from '@/contexts/AuthContext';
import { DespesaSchema, type DespesaFormValues, despesaCategorias } from './formSchema';
import type { FormDespesaProps } from './form.types';

export default function FormDespesa({ despesa, isEditMode = false }: FormDespesaProps) {
  const router = useRouter();
  const { user } = useAuth();

  const { control, handleSubmit, formState: { isSubmitting } } = useForm<DespesaFormValues>({
    resolver: zodResolver(DespesaSchema) as Resolver<DespesaFormValues>,
    defaultValues: isEditMode && despesa
      ? {
          description: despesa.description,
          amount: despesa.amount,
          date: despesa.date.substring(0, 10),
          category: despesa.category,
          notes: despesa.notes ?? '',
        }
      : {
          description: '',
          amount: '' as unknown as number,
          date: '',
          category: '' as unknown as number,
          notes: '',
        },
  });

  // control já tem tipagem correta: DespesaFormValues

  const onSubmit = async (data: DespesaFormValues) => {
    const { notes, ...base } = data;
    const payload = { ...base, ...(notes ? { notes } : {}) };

    if (isEditMode && despesa) {
      await despesasService.update(despesa.id, payload);
    } else {
      if (!user) throw new UnauthorizedError();
      await despesasService.create({ ...payload, type: 1, userId: user.id });
    }
    router.push('/despesas');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <InputControlled<DespesaFormValues>
        name="description"
        control={control}
        label="Descrição"
        placeholder="Ex: Almoço no restaurante"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputControlled<DespesaFormValues>
          name="amount"
          control={control}
          label="Valor"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
        />
        <DatePickerControlled<DespesaFormValues>
          name="date"
          control={control}
          label="Data"
          placeholder="dd/mm/aaaa"
        />
      </div>

      <SelectControlled<DespesaFormValues>
        name="category"
        control={control}
        label="Categoria"
        options={despesaCategorias}
      />

      <InputControlled<DespesaFormValues>
        name="notes"
        control={control}
        label="Observação"
        placeholder="Observações adicionais (opcional)"
      />

      <FormActions
        onCancel={() => router.push('/despesas')}
        isSubmitting={isSubmitting}
        isEditMode={isEditMode}
        submitClassName="bg-rose-600 hover:bg-rose-700 focus:ring-rose-500"
      />
    </form>
  );
}
