import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COLOR_ADJUST,
  normalizeColorAdjust,
  hasColorAdjust,
  colorFilter,
  makeLayer,
  drawLayers,
  cropLayer,
} from '../src/editor.js';

test('layer color adjustments normalize bounds and build deterministic CSS filters', () => {
  assert.deepEqual(DEFAULT_COLOR_ADJUST, {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
  });
  assert.ok(Object.isFrozen(DEFAULT_COLOR_ADJUST));
  const a = makeLayer({ width: 2, height: 2 }, 'a'),
    b = makeLayer({ width: 2, height: 2 }, 'b');
  assert.deepEqual(a.adjust, DEFAULT_COLOR_ADJUST);
  assert.notEqual(a.adjust, b.adjust, 'layers must not share one mutable adjustment object');
  assert.deepEqual(normalizeColorAdjust(undefined), DEFAULT_COLOR_ADJUST);
  assert.deepEqual(
    normalizeColorAdjust({ brightness: 999, contrast: -5, saturation: '150', hue: 'bad' }),
    { brightness: 200, contrast: 0, saturation: 150, hue: 0 },
  );
  assert.deepEqual(normalizeColorAdjust({ hue: -999 }), {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: -180,
  });
  assert.equal(hasColorAdjust(undefined), false);
  assert.equal(hasColorAdjust({ brightness: 100, contrast: 100, saturation: 100, hue: 0 }), false);
  assert.equal(hasColorAdjust({ saturation: 101 }), true);
  assert.equal(hasColorAdjust({ hue: -1 }), true);
  assert.equal(colorFilter(), 'none');
  assert.equal(
    colorFilter({ brightness: 150, contrast: 80, saturation: 50, hue: -30 }),
    'brightness(150%) contrast(80%) saturate(50%) hue-rotate(-30deg)',
  );
  assert.equal(
    colorFilter({ brightness: 100, contrast: 100, saturation: 100, hue: 45 }),
    'hue-rotate(45deg)',
  );
  const layer = { ...a, adjust: { brightness: 120, contrast: 90, saturation: 110, hue: 15 } };
  const cropped = cropLayer(layer, { x: 0, y: 0, w: 1, h: 1 });
  assert.deepEqual(cropped.adjust, layer.adjust, 'crop must keep color adjustments');
  assert.notEqual(cropped.adjust, layer.adjust, 'crop must not share the adjustment object');
});

test('drawLayers applies each visible layer filter and restores the canvas state', () => {
  const drawn = [];
  const state = { filter: 'none', globalAlpha: 1, globalCompositeOperation: 'source-over' };
  const stack = [];
  const ctx = {
    clearRect() {},
    translate() {},
    rotate() {},
    scale() {},
    save() {
      stack.push({ ...state });
    },
    restore() {
      Object.assign(state, stack.pop());
    },
    drawImage() {
      drawn.push({ ...state });
    },
  };
  for (const key of ['filter', 'globalAlpha', 'globalCompositeOperation'])
    Object.defineProperty(ctx, key, {
      get: () => state[key],
      set: (value) => (state[key] = value),
    });
  const source = { width: 4, height: 4 };
  const layers = [
    { ...makeLayer(source, 'base'), adjust: { brightness: 130, hue: 15 } },
    { ...makeLayer(source, 'hidden'), visible: false, adjust: { contrast: 50 } },
    {
      ...makeLayer(source, 'top'),
      blend: 'multiply',
      opacity: 0.5,
      adjust: { saturation: 0 },
    },
  ];
  drawLayers(ctx, layers, 4, 4);
  assert.equal(drawn.length, 2);
  assert.equal(drawn[0].filter, 'brightness(130%) hue-rotate(15deg)');
  assert.equal(drawn[1].filter, 'saturate(0%)');
  assert.equal(drawn[1].globalCompositeOperation, 'multiply');
  assert.equal(drawn[1].globalAlpha, 0.5);
  assert.equal(ctx.filter, 'none', 'restore must clear the layer filter');
  assert.equal(ctx.globalCompositeOperation, 'source-over');
});
