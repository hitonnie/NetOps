import { describe, expect, it } from 'vitest';
import { layoutRoomSigns, overlaps, ROOM_SIGN_PAD_X } from '../src/render/roomSigns';
import { FURNITURE, ROOMS, T } from '../src/world/layout';

function measuringContext(glyphWidth = 0.7): CanvasRenderingContext2D {
  const context = {
    font: '',
    measureText(text: string) {
      const size = Number.parseFloat(context.font.split(' ')[1]);
      const width = size * text.length * glyphWidth;
      return {
        width,
        actualBoundingBoxLeft: width / 2,
        actualBoundingBoxRight: width / 2,
        actualBoundingBoxAscent: size * 0.72,
        actualBoundingBoxDescent: size * 0.04,
      };
    },
  };
  return context as unknown as CanvasRenderingContext2D;
}

describe('office room signs', () => {
  it.each([11, 13, 13 / 0.9])('fits every full name inside its room at %f px without hitting furniture', size => {
    const ctx = measuringContext();
    const signs = layoutRoomSigns(ctx, size);
    expect(signs.map(sign => sign.text)).toEqual(ROOMS.map(room => room.name.toUpperCase()));
    for (const [i, { bounds, text, font }] of signs.entries()) {
      const room = ROOMS[i];
      expect(bounds.x).toBeGreaterThan(room.x * T);
      expect(bounds.y).toBeGreaterThan(room.y * T);
      expect(bounds.x + bounds.w).toBeLessThan((room.x + room.w) * T);
      expect(bounds.y + bounds.h).toBeLessThan((room.y + room.h) * T);
      expect(FURNITURE.some(item => overlaps(bounds, {
        x: item.x * T, y: item.y * T, w: item.w * T, h: item.h * T,
      }))).toBe(false);
      expect(signs.slice(i + 1).some(other => overlaps(bounds, other.bounds))).toBe(false);
      ctx.font = font;
      expect(ctx.measureText(text).width).toBeLessThanOrEqual(bounds.w - ROOM_SIGN_PAD_X * 2 + 0.0001);
    }
  });

  it('reduces text size when a wide font does not fit', () => {
    const ctx = measuringContext(1.5);
    const signs = layoutRoomSigns(ctx, 14);
    const manager = signs.find(sign => sign.text === 'MANAGER')!;
    const borealis = signs.find(sign => sign.text.endsWith('BOREALIS'))!;
    expect(manager.font).toContain('14px');
    expect(borealis.font).not.toContain('14px');
    ctx.font = borealis.font;
    expect(ctx.measureText(borealis.text).width).toBeLessThanOrEqual(borealis.bounds.w - ROOM_SIGN_PAD_X * 2 + 0.0001);
  });
});
