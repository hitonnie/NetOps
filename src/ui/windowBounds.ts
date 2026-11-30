export interface WindowBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const WINDOW_MARGIN = 8;

export function fitDeviceWindow(bounds: WindowBounds, width: number, height: number): WindowBounds {
  const maxWidth = Math.max(0, width - WINDOW_MARGIN * 2);
  const maxHeight = Math.max(0, height - WINDOW_MARGIN * 2);
  const w = Math.min(maxWidth, Math.max(440, bounds.w));
  const h = Math.min(maxHeight, Math.max(220, bounds.h));
  return {
    x: Math.max(WINDOW_MARGIN, Math.min(bounds.x, width - WINDOW_MARGIN - w)),
    y: Math.max(WINDOW_MARGIN, Math.min(bounds.y, height - WINDOW_MARGIN - h)),
    w,
    h,
  };
}
