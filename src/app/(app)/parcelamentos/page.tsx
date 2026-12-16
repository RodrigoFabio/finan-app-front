"use client";

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ListLayout } from '@/layouts';
import { Button, IconPlus } from '@/components/ui';
import { listParcelamentos, cancelParcelamento } from '@/backend/modules/parcelamentos/parcelamentos.actions';
import type { Parcelamento } from '@/backend/modules/parcelamentos/parcelamentos.types';
import { useMinimumDelay } from '@/hooks/useMinimumDelay';
import Filter from './_components/Filter';
import ParcelamentoCard from './_components/ParcelamentoCard';
import { ParcelamentoListSkeleton } from './_components/ParcelamentoCardSkeleton';

function ParcelamentosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [parcelamentos, setParcelamentos] = useState<Parcelamento[]>([]);
  const [loading, setLoading] = useState(true);
  const withMinimumDelay = useMinimumDelay(1000);

  useEffect(() => {
    setLoading(true);
    withMinimumDelay(listParcelamentos())
      .then((data) => {
        const status = searchParams.get('status');
        const startDate = searchParams.get('startDate');

        let result = [...data];
        if (status) result = result.filter((p) => p.status === status);
        if (startDate) result = result.filter((p) => p.startDate >= startDate);

        setParcelamentos(result);
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  async function handleCancelar(id: string) {
    if (!window.confirm('Tem certeza que deseja cancelar este parcelamento?')) return;
    await cancelParcelamento(id);
    setParcelamentos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'cancelled' as const } : p))
    );
  }

  return (
    <ListLayout
      title="Parcelamentos"
      actions={
        <Button
          onClick={() => router.push('/parcelamentos/cadastrar')}
          className="bg-amber-600 hover:bg-amber-700 focus:ring-amber-500"
        >
          <IconPlus size={14} />
          Novo Parcelamento
        </Button>
      }
      filters={<Filter />}
    >
      {loading ? (
        <ParcelamentoListSkeleton />
      ) : parcelamentos.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-sm text-neutral-500">
          Nenhum parcelamento encontrado.
        </div>
      ) : (
        parcelamentos.map((parcelamento) => (
          <ParcelamentoCard
            key={parcelamento.id}
            parcelamento={parcelamento}
            onEdit={() => router.push(`/parcelamentos/editar/${parcelamento.id}`)}
            onCancelar={handleCancelar}
          />
        ))
      )}
    </ListLayout>
  );
}

export default function ParcelamentosPage() {
  return (
    <Suspense>
      <ParcelamentosContent />
    </Suspense>
  );
}
