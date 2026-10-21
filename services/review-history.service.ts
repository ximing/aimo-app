import { getMemo } from '@/api/memo';
import { getReviewHistory, type ReviewDayCard } from '@/api/spaced-repetition';
import { dayRange, localDay, shiftDay } from '@/lib/review-day';
import type { Memo } from '@/types/memo';
import { Service } from '@rabjs/react';

export interface ReviewListItem {
  card: ReviewDayCard;
  memo: Memo;
}

class ReviewHistoryService extends Service {
  selectedDay = localDay();
  cards: ReviewDayCard[] = [];
  items: ReviewListItem[] = [];
  loading = false;
  error: string | null = null;

  async load(day = this.selectedDay): Promise<void> {
    const today = localDay();
    const nextDay = day > today ? today : day;
    this.selectedDay = nextDay;
    this.loading = true;
    this.error = null;
    try {
      const range = dayRange(nextDay);
      const cards = await getReviewHistory({
        ...range,
        includeDue: nextDay === today,
      });
      this.cards = cards;
      this.items = await hydrateReviewMemos(cards);
    } catch (error) {
      this.cards = [];
      this.items = [];
      this.error = error instanceof Error ? error.message : '获取复习记录失败';
    } finally {
      this.loading = false;
    }
  }

  async shift(delta: number): Promise<void> {
    await this.load(shiftDay(this.selectedDay, delta));
  }
}

function previewMemo(card: ReviewDayCard): Memo {
  const reviewedAt = card.reviewedAt ? new Date(card.reviewedAt).getTime() : Date.now();
  const timestamp = Number.isNaN(reviewedAt) ? Date.now() : reviewedAt;
  return {
    memoId: card.memoId,
    uid: '',
    content: card.content || card.title,
    type: 'text',
    isPublic: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function hasListMemo(memo: ReviewDayCard['memo']): memo is Memo {
  return Boolean(memo && typeof memo.content === 'string' && memo.memoId);
}

async function hydrateReviewMemos(cards: ReviewDayCard[]): Promise<ReviewListItem[]> {
  return Promise.all(
    cards.map(async (card) => {
      if (hasListMemo(card.memo)) {
        return { card, memo: card.memo };
      }
      try {
        return { card, memo: await getMemo(card.memoId) };
      } catch {
        return { card, memo: previewMemo(card) };
      }
    }),
  );
}

export default ReviewHistoryService;
