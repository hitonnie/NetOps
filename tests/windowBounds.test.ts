import { describe, expect, it } from 'vitest';
import { fitDeviceWindow, WINDOW_MARGIN } from '../src/ui/windowBounds';

describe('device windows', () => {
  const preferred = { x: 620, y: 86, w: 880, h: 680 };

  it('keeps the preferred bounds in a large workspace', () => {
    expect(fitDeviceWindow(preferred, 1920, 960)).toEqual(preferred);
  });

  it.each([[1920, 440], [1024, 584], [800, 490], [480, 168], [320, 400]])(
    'keeps the title bar and all four edges reachable in a %d x %d workspace',
    (width, height) => {
      const fitted = fitDeviceWindow(preferred, width, height);
      expect(fitted.x).toBeGreaterThanOrEqual(WINDOW_MARGIN);
      expect(fitted.y).toBeGreaterThanOrEqual(WINDOW_MARGIN);
      expect(fitted.x + fitted.w).toBeLessThanOrEqual(width - WINDOW_MARGIN);
      expect(fitted.y + fitted.h).toBeLessThanOrEqual(height - WINDOW_MARGIN);
    },
  );

  it('still lets the inspector fill a compact workspace and restore its wide size', () => {
    expect(fitDeviceWindow(preferred, 480, 168)).toEqual({ x: 8, y: 8, w: 464, h: 152 });
    expect(fitDeviceWindow(preferred, 1920, 960)).toEqual(preferred);
  });

  it('clamps dragging or resizing past the edges', () => {
    expect(fitDeviceWindow({ x: -70, y: -35, w: 60, h: 70 }, 800, 475)).toEqual({ x: 8, y: 8, w: 440, h: 220 });
    expect(fitDeviceWindow({ x: 790, y: 490, w: 1200, h: 800 }, 800, 475)).toEqual({ x: 8, y: 8, w: 784, h: 459 });
  });
});
