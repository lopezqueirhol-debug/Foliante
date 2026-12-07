import { apiRequest, type ApiResult } from './client';

export interface FinishedByMonth {
  month: string;
  count: number;
}

export function getFinishedByMonth(): Promise<ApiResult<FinishedByMonth[]>> {
  return apiRequest<FinishedByMonth[]>('/books/stats/finished-by-month');
}
