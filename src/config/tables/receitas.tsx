/**
 * Configuração da tabela de Receitas
 * Exemplo de como usar o DataTable genérico
 */

import { ColumnConfig } from '@/components/data-display/DataTable/DataTable.types';
import { formatCurrency, formatDate } from '@/components/data-display/DataTable/table-utils';
import type { Receita } from '@/backend/modules/receitas/receitas.types';
import { ROUTES, parseRoute } from '@/constants/routes';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

export const receitasTableConfig: ColumnConfig<Receita>[] = [
  {
    key: 'description',
    label: 'Descrição',
    sortable: true,
    width: '30%',
  },
  {
    key: 'amount',
    label: 'Valor',
    format: (val) => formatCurrency(val),
    align: 'right',
    sortable: true,
    width: '15%',
  },
  {
    key: 'date',
    label: 'Data',
    format: (val) => formatDate(val),
    sortable: true,
    width: '15%',
  },
  {
    key: 'category',
    label: 'Categoria',
    sortable: true,
    width: '15%',
  },
  {
    key: 'type',
    label: 'Tipo',
    render: () => 'Receita',
    align: 'center',
    width: '10%',
  },
  {
    key: 'actions',
    label: 'Ações',
    render: (_, row) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const router = useRouter();
      return (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              router.push(parseRoute(ROUTES.RECEITAS.EDIT, { id: row.id }));
            }}
          >
            Editar
          </Button>
        </div>
      );
    },
    align: 'center',
    width: '15%',
  },
];
