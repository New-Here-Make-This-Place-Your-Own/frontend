import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, type CameraRef, GeoJSONSource, Images, Layer, Map, type ViewState } from '@maplibre/maplibre-react-native';
import { tap } from '@/lib/haptics';
import { mapImages } from '@/lib/map-images';
import { baseStyle, cameraPitch, fogLayers, pinLayers } from '@/lib/map-style';
import { FogMapProps, MapControls, MapCredit, MAX_ZOOM, MIN_ZOOM, START_ZOOM, styles, useBreath, useFogData } from './fog-map/shared';

export type { FogPoint } from './fog-map/shared';

const PIN_HITBOX = { top: 20, right: 20, bottom: 20, left: 20 };

/**
 * The explorer's map: a MapLibre vector map drawn in the chosen mood, covered
 * in drifting fog that clears wherever you saved a find.
 */
export function FogMap({ centre, points, theme, height = 420, selected, onSelect, children, fullBleed = false, controlsTop = 12, creditBottom = 6 }: FogMapProps) {
  const camera = useRef<CameraRef>(null);
  // Where the camera last settled, so switching moods keeps your place.
  const [view, setView] = useState<{ center: [number, number]; zoom: number }>({ center: [centre.longitude, centre.latitude], zoom: START_ZOOM });
  const style = useMemo(() => baseStyle(theme), [theme]);
  const { fog, finds } = useFogData(centre, points, theme, selected);
  const breath = useBreath();

  const remember = (state: ViewState) => setView({ center: state.center, zoom: state.zoom });
  const zoomBy = (delta: number) => {
    tap();
    camera.current?.zoomTo(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, view.zoom + delta)), { duration: 300 });
  };

  return <View style={[styles.frame, fullBleed && { borderRadius: 0 }, { height }]}>
    {/* Remount per mood so the style, images and fog all load together. */}
    <Map key={theme.id} style={StyleSheet.absoluteFill} mapStyle={style} attribution={false} logo={false} compass={false}
      touchPitch={false} touchRotate={false} onPress={() => onSelect?.(null)} onRegionDidChange={e => remember(e.nativeEvent)}>
      <Camera ref={camera} minZoom={MIN_ZOOM} maxZoom={MAX_ZOOM}
        initialViewState={{ center: view.center, zoom: view.zoom, pitch: cameraPitch(theme) }} />
      <Images images={mapImages} />
      <GeoJSONSource id="fog" data={fog}>
        {fogLayers(theme, breath).map(layer => <Layer key={layer.id} {...layer} />)}
      </GeoJSONSource>
      <GeoJSONSource id="finds" data={finds} hitbox={PIN_HITBOX} onPress={e => {
        const id = e.nativeEvent.features[0]?.properties?.id;
        if (typeof id === 'string') { tap(); onSelect?.(id); }
      }}>
        {pinLayers(theme).map(layer => <Layer key={layer.id} {...layer} />)}
      </GeoJSONSource>
    </Map>
    {children}
    <MapControls top={controlsTop} onZoomIn={() => zoomBy(1)} onZoomOut={() => zoomBy(-1)} onRecentre={() => {
      tap();
      camera.current?.easeTo({ center: [centre.longitude, centre.latitude], zoom: START_ZOOM, duration: 600 });
    }} />
    <MapCredit bottom={creditBottom} />
  </View>;
}
