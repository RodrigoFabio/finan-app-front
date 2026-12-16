'use server';

// Server actions do módulo Dashboard: ponto de entrada das telas no backend.

import { requireUserId } from '@/backend/shared/session';
import { dashboardService } from './dashboard.service';
import type { DashboardData } from './dashboard.types';

export async function getDashboardData(): Promise<DashboardData> {
  const userId = await requireUserId();
  return dashboardService.getDashboardData(userId);
}
