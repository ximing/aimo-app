import assert from 'node:assert/strict';

import { dayLabel, dayRange, localDay, shiftDay } from './review-day';

const today = localDay(new Date(2026, 9, 14, 15, 30));
assert.equal(today, '2026-10-14');
assert.equal(shiftDay(today, -1), '2026-10-13');
assert.equal(shiftDay('2026-03-01', -1), '2026-02-28');
assert.equal(dayLabel(today, today), '今天');
assert.equal(dayLabel('2026-10-13', today), '昨天');
assert.equal(dayLabel('2026-10-02', today), '10月2日');
assert.equal(dayLabel('2025-12-31', today), '2025年12月31日');

const range = dayRange('2026-10-14');
assert.equal(new Date(range.to).getTime() - new Date(range.from).getTime(), 24 * 60 * 60 * 1000);

console.log('review-day tests passed');
