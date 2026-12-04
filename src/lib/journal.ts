import { GhostNote, Memory } from './backend';
export type MapPin = GhostNote & { kind: 'memory' | 'ghost' };
export function mapPins(memories: Memory[], ghosts: GhostNote[]): MapPin[] {
  const own = new Set(memories.map(m => m.id));
  return [...memories.map(m => ({ ...m, kind: 'memory' as const })), ...ghosts.filter(g => !own.has(g.id)).map(g => ({ ...g, kind: 'ghost' as const }))]
    .filter(p => Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180);
}
export function monthGroups<T extends { created_at: string }>(items: T[]): { key: string; label: string; items: T[] }[] {
  const groups = new Map<string, { key: string; label: string; items: T[] }>();
  for (const item of items) {
    const date = new Date(item.created_at);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (!groups.has(key)) groups.set(key, { key, label: date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), items: [] });
    groups.get(key)!.items.push(item);
  }
  return [...groups.values()];
}
export function timeRemaining(expires: string, now: number): string {
  const minutes = Math.ceil((new Date(expires).getTime() - now) / 60000);
  if (minutes <= 0) return 'In Past quests';
  if (minutes >= 1440) return `${Math.floor(minutes / 1440)}d ${Math.floor(minutes % 1440 / 60)}h left`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
}
export const interestLabels: Record<string, string> = { sensory: 'Photography', food: 'Food & markets', culture: 'Local culture', architecture: 'Architecture', nature: 'Nature', art: 'Art', history: 'History' };
