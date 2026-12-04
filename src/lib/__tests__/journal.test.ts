import { test, expect } from '@jest/globals';
import { mapPins, monthGroups, timeRemaining } from '../journal';

test('map deduplicates your shared memory and excludes invalid coordinates', () => {
  const note = { id: 'mine', caption: null, latitude: -20, longitude: 57, created_at: '2026-09-20T12:00:00Z' };
  const result = mapPins([{ ...note, photo_path: 'private.jpg', is_ghost: true }], [note, { ...note, id: 'other' }, { ...note, id: 'bad', latitude: 91 }]);
  expect(result.map(p => [p.id, p.kind])).toEqual([['mine', 'memory'], ['other', 'ghost']]);
});
test('journal separates the same month across years and retains item ordering', () => {
  const items = [{ created_at: '2026-09-20T12:00:00Z' }, { created_at: '2026-09-19T12:00:00Z' }, { created_at: '2025-09-20T12:00:00Z' }];
  expect(monthGroups(items).map(g => g.items)).toEqual([items.slice(0, 2), items.slice(2)]);
});
test('timers preserve the expiration boundary and show multi-day curator duration', () => {
  const now = Date.parse('2026-09-20T12:00:00Z');
  expect(timeRemaining('2026-09-20T12:00:00Z', now)).toBe('In Past quests');
  expect(timeRemaining('2026-09-20T12:00:01Z', now)).toBe('0h 1m left');
  expect(timeRemaining('2026-09-22T14:00:00Z', now)).toBe('2d 2h left');
});
