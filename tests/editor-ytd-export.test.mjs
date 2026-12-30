import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createYtd } from '../src/asset-tools.js';
import { readYtd, writeYtd } from '../src/resource.js';
import { optimizeYtd } from '../src/texture-optimize.js';

const hash = (bytes) => createHash('sha256').update(new Uint8Array(bytes)).digest('hex');
const texture = (name, w, h, alpha = false) => ({
  name,
  w,
  h,
  out: Uint8Array.from({ length: w * h * 4 }, (_, i) =>
    i % 4 === 3 ? (alpha ? (Math.floor(i / 4) % 4) * 85 : 255) : [180, 70, 40][i % 4],
  ),
});

test('editor YTD export upgrades edited BGRA textures to DXT1/DXT5 with mipmaps without downscaling', () => {
  const resource = readYtd(
    createYtd([texture('opaque', 64, 32), texture('alpha', 32, 32, true), texture('tiny', 1, 1)])
      .buffer,
  );
  const opaque = resource.textures.find((t) => t.name === 'opaque');
  opaque.out = new Uint8ClampedArray(opaque.out);
  opaque.out[0] = 255;
  opaque.out[1] = 255;
  opaque.out[2] = 0;
  const bgra = writeYtd(resource, resource.textures),
    original = hash(bgra);
  const result = optimizeYtd(bgra.buffer, { maxSize: 8192 });
  assert.equal(hash(bgra), original, 'compression export must not mutate the BGRA bytes');
  assert.equal(result.changed, 2);
  assert.ok(result.after < result.before, 'compressed payload did not reduce texture memory');
  const saved = readYtd(result.bytes.buffer);
  const byName = (name) => saved.textures.find((t) => t.name === name),
    opaqueOut = byName('opaque'),
    alphaOut = byName('alpha'),
    tinyOut = byName('tiny');
  assert.equal(opaqueOut.w, 64);
  assert.equal(opaqueOut.h, 32);
  assert.equal(opaqueOut.format, 'DXT1');
  assert.equal(opaqueOut.mipLevels, 7);
  assert.equal(alphaOut.w, 32);
  assert.equal(alphaOut.h, 32);
  assert.equal(alphaOut.format, 'DXT5');
  assert.equal(alphaOut.mipLevels, 6);
  assert.equal(tinyOut.format, 'RGBA', 'a 1x1 texture cannot shrink and must stay uncompressed');
  assert.equal(tinyOut.mipLevels, 1);
  assert.deepEqual([...tinyOut.out], [...resource.textures.find((t) => t.name === 'tiny').out]);
  for (let i = 0; i < opaqueOut.out.length; i += 4) {
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(opaqueOut.out[i + c] - opaque.out[i + c]) <= 16);
    assert.equal(opaqueOut.out[i + 3], 255);
  }
});

test('maximum optimiser size preserves source dimensions while adding a mip chain', () => {
  const input = createYtd([texture('cloth', 16, 16, true)]);
  const result = optimizeYtd(input.buffer, { maxSize: 8192 });
  const saved = readYtd(result.bytes.buffer).textures[0];
  assert.equal(saved.w, 16);
  assert.equal(saved.h, 16);
  assert.equal(saved.format, 'DXT5');
  assert.equal(saved.mipLevels, 5);
});
