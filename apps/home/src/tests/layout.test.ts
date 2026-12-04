import { MAX_ZOOM, MIN_ZOOM, columnsFor, scatter, zoomCamera } from '../canvas/layout';
import { CHUNK, fieldStickerById, fieldStickers } from '../canvas/field';
import { loadPositions, savePositions } from '../canvas/storage';

test('scatter is deterministic and gives every item its own spot', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  const first = scatter(ids, 3);
  expect(scatter(ids, 3)).toEqual(first);

  const spots = new Set(ids.map((id) => `${first[id].x},${first[id].y}`));
  expect(spots.size).toBe(ids.length);
  for (const id of ids) {
    expect(Math.abs(first[id].rotate)).toBeLessThanOrEqual(3.5);
  }
});

test('columnsFor stays between 1 and 5', () => {
  expect(columnsFor(320)).toBe(1);
  expect(columnsFor(1280)).toBe(4);
  expect(columnsFor(5000)).toBe(5);
});

test('zoomCamera keeps the point under the cursor fixed and clamps zoom', () => {
  const camera = { x: 100, y: 50, zoom: 1 };
  const zoomed = zoomCamera(camera, 300, 200, 2);
  // The board point under (300, 200) was (200, 150) and must still be there.
  expect((300 - zoomed.x) / zoomed.zoom).toBeCloseTo(200);
  expect((200 - zoomed.y) / zoomed.zoom).toBeCloseTo(150);

  expect(zoomCamera(camera, 0, 0, 100).zoom).toBe(MAX_ZOOM);
  expect(zoomCamera(camera, 0, 0, 0.01).zoom).toBe(MIN_ZOOM);
});

test('saved positions survive a round trip and junk is dropped', () => {
  savePositions({ a: { x: 1, y: 2 } });
  expect(loadPositions()).toEqual({ a: { x: 1, y: 2 } });

  localStorage.setItem('curiosities:home:v1', JSON.stringify({ positions: { a: { x: 'no' }, b: null } }));
  expect(loadPositions()).toEqual({});

  localStorage.setItem('curiosities:home:v1', '{not json');
  expect(loadPositions()).toEqual({});
});

test('field stickers are the same every time and stay out of the clear area', () => {
  const keepClear = { left: 0, top: 0, right: CHUNK * 2, bottom: CHUNK * 2 };
  const range = { x0: -3, x1: 4, y0: -3, y1: 4 };
  const first = fieldStickers(range, keepClear);
  expect(fieldStickers(range, keepClear)).toEqual(first);
  expect(first.length).toBeGreaterThan(0);

  for (const sticker of first) {
    const inClearChunk =
      sticker.x >= 0 && sticker.x < CHUNK * 2 && sticker.y >= 0 && sticker.y < CHUNK * 2;
    expect(inClearChunk).toBe(false);
    expect(fieldStickerById(sticker.id, keepClear)).toEqual(sticker);
  }
  expect(fieldStickerById('sticker:star', keepClear)).toBeUndefined();
});

test('field stickers give up on absurdly large ranges', () => {
  const none = { left: 0, top: 0, right: 0, bottom: 0 };
  expect(fieldStickers({ x0: 0, x1: 100, y0: 0, y1: 100 }, none)).toEqual([]);
});
