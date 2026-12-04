import MapView, { Marker } from 'react-native-maps';
import { MapPin } from '@/lib/journal';
export function GhostMap({ notes, onSelect }: { notes: MapPin[]; onSelect?: (id: string) => void }) {
  if (!notes.length) return null;
  return <MapView style={{ height: 400, width: '100%' }} initialRegion={{ latitude: notes[0].latitude, longitude: notes[0].longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }}>
    {notes.map(note => <Marker key={note.id} coordinate={{ latitude: note.latitude, longitude: note.longitude }} pinColor={note.kind === 'memory' ? '#fa6b50' : '#76628d'} title={note.kind === 'memory' ? 'Your memory' : 'Anonymous ghost note'} description={note.caption || 'A saved moment'} onPress={() => onSelect?.(note.id)} />)}
  </MapView>;
}
