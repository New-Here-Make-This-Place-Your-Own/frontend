import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Asset } from 'expo-asset';
import { getVersion, Map as GLMap, setWorkerUrl, type GeoJSONSource, type LayerSpecification as GLLayer, type MapMouseEvent, type StyleSpecification as GLStyle } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { tap } from '@/lib/haptics';
import { mapImages } from '@/lib/map-images';
import { baseStyle, cameraPitch, fogLayers, pinLayers } from '@/lib/map-style';
import { FogMapProps, MapControls, MapCredit, MAX_ZOOM, MIN_ZOOM, START_ZOOM, styles, useBreath, useFogData } from './fog-map/shared';

export type { FogPoint } from './fog-map/shared';

// Metro bundles maplibre-gl without its worker file, so the worker comes from the
// npm CDN at exactly the bundled version (maplibre-gl loads cross-origin workers itself).
setWorkerUrl(`https://cdn.jsdelivr.net/npm/maplibre-gl@${getVersion()}/dist/maplibre-gl-worker.mjs`);

let imagesPromise: Promise<[string, HTMLImageElement, number][]> | null = null;
/** Load every map image once, so styles never render with a missing pattern. */
function loadImages() {
  imagesPromise ??= Promise.all(Object.entries(mapImages).map(([id, mod]) => new Promise<[string, HTMLImageElement, number]>(resolve => {
    const asset = Asset.fromModule(mod);
    const img = new window.Image();
    img.onload = () => resolve([id, img, asset.width ? img.naturalWidth / asset.width : 1]);
    img.onerror = () => resolve([id, img, 1]);
    img.src = asset.uri;
  })));
  return imagesPromise;
}

/** Web build of the explorer's map, drawn with maplibre-gl from the same mood styles as the app. */
export function FogMap({ centre, points, theme, height = 420, selected, onSelect, children, fullBleed = false, controlsTop = 12, creditBottom = 6 }: FogMapProps) {
  const host = useRef<View>(null);
  const map = useRef<GLMap | null>(null);
  const view = useRef({ center: [centre.longitude, centre.latitude] as [number, number], zoom: START_ZOOM });
  const { fog, finds } = useFogData(centre, points, theme, selected);
  const breath = useBreath();
  const latest = useRef({ fog, finds, onSelect, breath });
  useEffect(() => { latest.current = { fog, finds, onSelect, breath }; });
  const style = useMemo(() => baseStyle(theme), [theme]);

  useEffect(() => {
    const container = host.current as unknown as HTMLElement | null;
    if (!container) return;
    let cancelled = false;
    let instance: GLMap | null = null;
    void loadImages().then(images => {
      if (cancelled) return;
      instance = new GLMap({
        container, style: style as unknown as GLStyle, center: view.current.center, zoom: view.current.zoom,
        pitch: cameraPitch(theme), minZoom: MIN_ZOOM, maxZoom: MAX_ZOOM, attributionControl: false, dragRotate: false, pitchWithRotate: false,
      });
      const m = instance;
      map.current = m;
      for (const [id, img, pixelRatio] of images) if (img.naturalWidth && !m.hasImage(id)) m.addImage(id, img, { pixelRatio });
      m.on('styleimagemissing', () => undefined);
      m.on('moveend', () => { const c = m.getCenter(); view.current = { center: [c.lng, c.lat], zoom: m.getZoom() }; });
      m.on('load', () => {
        m.addSource('fog', { type: 'geojson', data: latest.current.fog });
        m.addSource('finds', { type: 'geojson', data: latest.current.finds });
        for (const layer of fogLayers(theme, latest.current.breath)) m.addLayer(layer as unknown as GLLayer);
        const pins = pinLayers(theme);
        for (const layer of pins) m.addLayer(layer as unknown as GLLayer);
        const pinIds = pins.map(l => l.id);
        m.on('click', (e: MapMouseEvent) => {
          const hit = m.queryRenderedFeatures([[e.point.x - 20, e.point.y - 20], [e.point.x + 20, e.point.y + 20]], { layers: pinIds })[0];
          const id = hit?.properties?.id;
          if (typeof id === 'string') { tap(); latest.current.onSelect?.(id); } else latest.current.onSelect?.(null);
        });
        pinIds.forEach(id => {
          m.on('mouseenter', id, () => { m.getCanvas().style.cursor = 'pointer'; });
          m.on('mouseleave', id, () => { m.getCanvas().style.cursor = ''; });
        });
      });
    });
    return () => { cancelled = true; instance?.remove(); map.current = null; };
  }, [style, theme]);

  useEffect(() => {
    const m = map.current;
    if (!m?.isStyleLoaded()) return;
    (m.getSource('fog') as GeoJSONSource | undefined)?.setData(fog);
    (m.getSource('finds') as GeoJSONSource | undefined)?.setData(finds);
  }, [fog, finds]);

  useEffect(() => {
    const m = map.current;
    if (!m?.isStyleLoaded()) return;
    for (const layer of fogLayers(theme, breath)) {
      const paint = layer.paint as Record<string, unknown> | undefined;
      if (m.getLayer(layer.id) && paint?.['fill-opacity'] !== undefined) m.setPaintProperty(layer.id, 'fill-opacity', paint['fill-opacity'] as number);
    }
  }, [breath, theme]);

  const zoomBy = (delta: number) => { tap(); map.current?.zoomTo(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, (map.current?.getZoom() ?? START_ZOOM) + delta)), { duration: 300 }); };

  return <View style={[styles.frame, fullBleed && { borderRadius: 0 }, { height }]}>
    {/* maplibre-gl makes its container position: relative, so it gets a wrapper that fills the frame. */}
    <View style={StyleSheet.absoluteFill}><View ref={host} style={{ width: '100%', height: '100%' }} /></View>
    {children}
    <MapControls top={controlsTop} onZoomIn={() => zoomBy(1)} onZoomOut={() => zoomBy(-1)} onRecentre={() => {
      tap();
      map.current?.easeTo({ center: [centre.longitude, centre.latitude], zoom: START_ZOOM, duration: 600 });
    }} />
    <MapCredit bottom={creditBottom} />
  </View>;
}
