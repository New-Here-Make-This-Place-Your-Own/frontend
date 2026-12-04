import { MapPin } from '@/lib/journal';
export function GhostMap({ notes }: { notes: MapPin[]; onSelect?: (id: string) => void }) {
  if (!notes.length) return null;
  const { latitude: lat, longitude: lon } = notes[0];
  return <iframe title="Selected memory or ghost note location" style={{ width: '100%', height: 400, border: 0 }} src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon-.02},${lat-.02},${lon+.02},${lat+.02}&layer=mapnik&marker=${lat},${lon}`} />;
}
