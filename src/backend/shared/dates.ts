// Utilitários para datas sem horário ('YYYY-MM-DD'), que é como as datas de
// transações e parcelamentos trafegam nos DTOs e são gravadas (@db.Date).

const APP_TIME_ZONE = 'America/Sao_Paulo';

export function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromDateOnly(dateOnly: string): Date {
  return new Date(`${dateOnly}T00:00:00.000Z`);
}

// "Hoje" no fuso do aplicativo, e não no do servidor (que costuma ser UTC).
export function todayDateOnly(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIME_ZONE }).format(now);
}

// Soma meses mantendo o dia; se o dia não existe no mês de destino, usa o
// último dia dele (31/01 + 1 mês = 28 ou 29/02).
export function addMonths(dateOnly: string, months: number): string {
  const source = fromDateOnly(dateOnly);
  const year = source.getUTCFullYear();
  const month = source.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toDateOnly(new Date(Date.UTC(year, month, Math.min(source.getUTCDate(), lastDay))));
}

export function monthRange(dateOnly: string): { startDate: string; endDate: string } {
  const source = fromDateOnly(dateOnly);
  const year = source.getUTCFullYear();
  const month = source.getUTCMonth();
  return {
    startDate: toDateOnly(new Date(Date.UTC(year, month, 1))),
    endDate: toDateOnly(new Date(Date.UTC(year, month + 1, 0))),
  };
}
