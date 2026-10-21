import type { Memo } from '@/types/memo';

import { apiGet } from './common';

export interface ReviewDayCard {
  memoId: string;
  cardId: string | null;
  title: string;
  content: string;
  reviewedAt: string | null;
  status: 'reviewed' | 'due';
  /** Full list-page memo. Absent on servers that only return the preview. */
  memo?: Memo | null;
}

export const getReviewHistory = async (params: {
  from: string;
  to: string;
  includeDue: boolean;
}): Promise<ReviewDayCard[]> => {
  const query = new URLSearchParams({
    from: params.from,
    to: params.to,
    includeDue: params.includeDue ? '1' : '0',
  });
  const response = await apiGet<{ cards: ReviewDayCard[] }>(
    `/spaced-repetition/history?${query.toString()}`,
  );
  if (response.code !== 0) {
    throw new Error(response.msg || '获取复习记录失败');
  }
  return response.data.cards;
};
