import { describe, expect, it } from '@jest/globals';
import { weeksExplored } from '../streak';

const now = new Date(2026, 11, 3); // Thursday 3 Dec 2026
const daysAgo = (n: number) => new Date(2026, 11, 3 - n);

describe('weeksExplored', () => {
  it('is zero with no memories', () => {
    expect(weeksExplored([], now)).toEqual({ weeks: 0, activeThisWeek: false, skipUsed: false });
  });

  it('counts consecutive weeks including this one', () => {
    expect(weeksExplored([daysAgo(0), daysAgo(7), daysAgo(14)], now).weeks).toBe(3);
  });

  it('does not break when this week has no memory yet', () => {
    const result = weeksExplored([daysAgo(7), daysAgo(14)], now);
    expect(result.weeks).toBe(2);
    expect(result.activeThisWeek).toBe(false);
  });

  it('forgives one missed week but not two', () => {
    expect(weeksExplored([daysAgo(0), daysAgo(14), daysAgo(21)], now)).toMatchObject({ weeks: 3, skipUsed: true });
    expect(weeksExplored([daysAgo(0), daysAgo(21), daysAgo(28)], now).weeks).toBe(1);
  });
});
