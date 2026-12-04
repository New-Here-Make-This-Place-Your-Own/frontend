import { describe, expect, it } from '@jest/globals';
import { distanceMetres, metresPerPixel, project, unproject, uncoveredPercent, visibleTiles } from '../fog';

const portLouis = { latitude: -20.1609, longitude: 57.5012 };

describe('fog geometry', () => {
  it('round-trips a point through world pixels', () => {
    const p = project(portLouis, 15);
    const back = unproject(p.x, p.y, 15);
    expect(back.latitude).toBeCloseTo(portLouis.latitude, 6);
    expect(back.longitude).toBeCloseTo(portLouis.longitude, 6);
  });

  it('covers the viewport with tiles', () => {
    const tiles = visibleTiles(project(portLouis, 14), 390, 420, 14);
    expect(tiles.length).toBeGreaterThanOrEqual(4);
    expect(tiles.every(t => t.z === 14)).toBe(true);
  });

  it('measures metres per pixel near the equator', () => {
    expect(metresPerPixel(0, 0)).toBeCloseTo(156543, 0);
  });
});

describe('uncoveredPercent', () => {
  it('is zero with no memories', () => {
    expect(uncoveredPercent(portLouis, [])).toBe(0);
  });

  it('counts one memory as a small, non-zero share', () => {
    const value = uncoveredPercent(portLouis, [portLouis]);
    expect(value).toBeGreaterThanOrEqual(1);
    expect(value).toBeLessThan(5);
  });

  it('ignores memories outside the city', () => {
    expect(uncoveredPercent(portLouis, [{ latitude: -20.5, longitude: 57.5 }])).toBe(0);
  });

  it('measures distance in metres', () => {
    expect(distanceMetres(portLouis, { latitude: -20.1609, longitude: 57.5108 })).toBeCloseTo(1000, -2);
  });
});
