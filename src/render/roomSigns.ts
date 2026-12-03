import { FURNITURE, ROOMS, T } from '../world/layout';

export interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ROOM_INSET = 11;
const FURNITURE_GAP = 2;
export const ROOM_SIGN_PAD_X = 7;
const PAD_Y = 3;

const furniture = FURNITURE.map(({ x, y, w, h }) => ({
  x: x * T - FURNITURE_GAP,
  y: y * T - FURNITURE_GAP,
  w: w * T + FURNITURE_GAP * 2,
  h: h * T + FURNITURE_GAP * 2,
}));

export function overlaps(a: Bounds, b: Bounds): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
    a.y < b.y + b.h && a.y + a.h > b.y;
}

interface RoomSign {
  text: string;
  font: string;
  bounds: Bounds;
  baseline: number;
}

export function layoutRoomSigns(ctx: CanvasRenderingContext2D, size: number): RoomSign[] {
  const signs: RoomSign[] = [];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (const room of ROOMS) {
    const interior = {
      x: room.x * T + ROOM_INSET,
      y: room.y * T + ROOM_INSET,
      w: room.w * T - ROOM_INSET * 2,
      h: room.h * T - ROOM_INSET * 2,
    };
    const text = room.name.toUpperCase();
    const font = (fontSize: number) => `800 ${fontSize}px Nunito, system-ui, sans-serif`;
    ctx.font = font(size);
    const textWidth = (m: TextMetrics) => Math.max(m.width, 2 * Math.max(m.actualBoundingBoxLeft || 0, m.actualBoundingBoxRight || 0));
    const fittedSize = Math.min(size, size * (interior.w - 2 * ROOM_SIGN_PAD_X) / textWidth(ctx.measureText(text)));
    ctx.font = font(fittedSize);
    const metrics = ctx.measureText(text);
    const width = Math.min(interior.w, Math.ceil(textWidth(metrics)) + 2 * ROOM_SIGN_PAD_X);
    const ascent = metrics.actualBoundingBoxAscent || fittedSize * 0.8;
    const descent = metrics.actualBoundingBoxDescent || 0;
    const height = Math.ceil(ascent + descent) + 2 * PAD_Y;
    const bounds = positionSign(interior, width, height);
    if (bounds) signs.push({ text, font: ctx.font, bounds, baseline: bounds.y + PAD_Y + ascent });
  }
  return signs;
}

function positionSign(interior: Bounds, w: number, h: number): Bounds | undefined {
  const obstacles = furniture.filter(item => overlaps(item, interior));
  const preferredX = interior.x + (interior.w - w) / 2;
  const rows = [interior.y, ...obstacles.map(item => item.y + item.h)].sort((a, b) => a - b);
  for (const y of rows) {
    if (y < interior.y || y + h > interior.y + interior.h) continue;
    const blocking = obstacles.filter(item => y < item.y + item.h && y + h > item.y);
    const columns = [preferredX, ...blocking.flatMap(item => [item.x - w, item.x + item.w])]
      .sort((a, b) => Math.abs(a - preferredX) - Math.abs(b - preferredX));
    for (const x of columns) {
      const bounds = { x, y, w, h };
      if (x >= interior.x && x + w <= interior.x + interior.w && !blocking.some(item => overlaps(item, bounds))) {
        return bounds;
      }
    }
  }
}
