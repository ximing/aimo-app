import { getReviewHistory, type ReviewDayCard } from '@/api/spaced-repetition';
import { dayRange, localDay, shiftDay } from '@/lib/review-day';
import { Service } from '@rabjs/react';

class ReviewHistoryService extends Service {
  selectedDay = localDay();
  cards: ReviewDayCard[] = [];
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
      this.cards = await getReviewHistory({
        ...range,
        includeDue: nextDay === today,
      });
    } catch (error) {
      this.cards = [];
      this.error = error instanceof Error ? error.message : '获取复习记录失败';
    } finally {
      this.loading = false;
    }
  }

  async shift(delta: number): Promise<void> {
    await this.load(shiftDay(this.selectedDay, delta));
  }
}

export default ReviewHistoryService;
