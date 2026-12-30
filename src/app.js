import { mountClothingCatalog } from './clothing-catalog-ui.js';
import { mountCharacterMaker } from './character-maker-ui.js';
import { mountWorkspacePolish } from './workspace-polish.js';
import { defaultDrawableSelection, drawableView } from './drawable-selection.js';
import { resolveModelTexture, modelAlphaMode, modelPreviewAlpha } from './model-material.js';
import { resolveEditorDiffuse, editorTextureMatches } from './editor-material.js';
import { liveryReference, setVehicleLivery } from './vehicle-livery.js';
import {
  createModelMaterial,
  resolveSurfaceMaps,
  setSurfaceMaps,
  surfaceReferences,
} from './vehicle-surface.js';
import { composeProjectionLayers } from './projection-composite.js';
import {
  MAX_DECODED_TEXTURE_BYTES,
  MAX_YTD_INPUT_BYTES,
  textureThumbnail,
} from './texture-memory.js';
import { setProject } from './project-context.js';
import { mountCanvasStudio } from './canvas-studio.js';
import { mountSceneStudio } from './scene-studio.js';
import { mountAssetWorkshopUi } from './asset-workshop-ui.js';
import { mountWorkspaceShell } from './workspace-shell.js';
import { mountEditorialButtons } from './editorial-buttons.js';
import { mountNativeBuild } from './native-build-ui.js';
import { decodeResource } from './resource-client.js';
import { mountLivery } from './livery.js';
import { managePreview, mountPerformance } from './performance.js';
import { mountMinimalUi } from './ui-minimal.js';
import { mountPhotoshoot } from './photoshoot.js';
import { mountStickers3D } from './stickers-3d.js';
import * as THREE from 'three';
import { mountTools } from './tools-ui.js';
import { mountMaterialPreview } from './material-preview.js';
import { mountPedAttachments } from './ped-attachments.js';
import { readDds } from './asset-tools.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { writeYtd } from './resource.js';
import {
  makeLayer,
  cropLayer,
  drawLayers,
  drawUV,
  normalizeRect,
  validSize,
  layerPoint,
  localPoint,
  resizedLayer,
  layerBounds,
  normalizedAngle,
  eraseAt,
  resizeHandles,
  resizeFromHandle,
  maskAt,
  DEFAULT_COLOR_ADJUST,
  normalizeColorAdjust,
  hasColorAdjust,
  colorFilter,
} from './editor.js';
const $ = (id) => document.getElementById(id),
  canvas = $('textureCanvas'),
  ctx = canvas.getContext('2d'),
  files = [],
  textures = [];
let current = null,
  activeFile = null,
  modelFile = null,
  zoom = 1,
  brush = false,
  dirty = false,
  mapped = null,
  projectionPreview = null;
let toastTimer, livery, nativeBuild, canvasStudio, sceneStudio;
const materialMaps = [];
const previewMapSources = new WeakMap();
const modelEmbeddedSources = new WeakMap();
let mode = 'move',
  gesture = null,
  colorGesture = null,
  cropRect = null,
  drawableIndex = 0,
  pendingYtd = null,
  displayedModel = null;
function toast(t) {
  $('toast').textContent = t;
  $('toast').style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').style.display = 'none'), 6000);
}
const viewport = $('viewport'),
  scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(35, 1, 0.01, 10000);
let renderer,
  controls,
  model = new THREE.Group();
scene.add(model);
const sidebarInspector = document.createElement('div');
sidebarInspector.className = 'sidebar-inspector';
document
  .querySelector('.files')
  .insertBefore(sidebarInspector, document.querySelector('.sidebarbottom'));
sidebarInspector.append(document.querySelector('.layerinspector'));
const pedAttachments = mountPedAttachments({
  download,
  scene,
  container: sidebarInspector,
  prefix: 'ped',
  toast,
  hasBase: () => !!displayedModel,
  onChange: (fit) => {
    if (fit) frame();
    else renderer?.render(scene, camera);
  },
});
const layerDetails = document.createElement('details');
layerDetails.className = 'sidebar-layer';
layerDetails.innerHTML = '<summary>Edit layer</summary>';
sidebarInspector.append(layerDetails);
layerDetails.append(sidebarInspector.querySelector('.layerinspector'));
const pedMaterials = mountMaterialPreview({
  container: document.querySelector('.inspector'),
  prefix: 'ped',
  onChange: () => renderer?.render(scene, camera),
});
scene.add(new THREE.HemisphereLight(0xffffff, 0x596679, 2));
const key = new THREE.DirectionalLight(0xffeee5, 3);
key.position.set(3, 6, 4);
scene.add(key);
const fill = new THREE.DirectionalLight(0xadcaff, 2);
fill.position.set(-4, 2, -3);
scene.add(fill);
let wire = false;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.prepend(renderer.domElement);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  camera.position.set(2, 1, 3);
  managePreview({ renderer, camera, scene, controls, container: viewport, toast });
} catch {
  toast('WebGL tidak tersedia. Gunakan browser dengan akselerasi hardware untuk preview 3D.');
}
function applyArtwork(source, name, binding) {
  if (binding && binding.texture !== current)
    throw Error('Pilih kembali tekstur tempat artwork ini dipasang.');
  if (!current || current.isUV) throw Error('Pilih tekstur yang dapat diedit terlebih dahulu.');
  initLayers(current);
  if (!validSize(source.width, source.height)) throw Error('Ukuran artwork tidak valid.');
  remember(true);
  if (source.width !== current.w || source.height !== current.h) {
    const sx = source.width / current.w,
      sy = source.height / current.h;
    for (const layer of current.layers) {
      layer.x *= sx;
      layer.y *= sy;
      layer.w *= sx;
      layer.h *= sy;
    }
    current.w = source.width;
    current.h = source.height;
    cropRect = null;
    $('dimensions').textContent = `${current.w} × ${current.h}`;
  }
  const id = binding?.id || crypto.randomUUID();
  const layer = {
    ...makeLayer(source, name),
    projectionId: id,
    projectionPixels: source.projectionPixels,
    preserveSourceAlpha: source.preserveSourceAlpha,
  };
  const index = current.layers.findIndex((l) => l.projectionId === id);
  if (index < 0) current.layers.push(layer);
  else current.layers[index] = layer;
  current.selected = index < 0 ? current.layers.length - 1 : index;
  $('apply').checked = true;
  setMode('move');
  renderComposite(true);
  renderLayers();
  renderTextures();
  drawGuide();
  applyTexture();
  fitCanvas();
  return { texture: current, id };
}
const stickers3d = mountStickers3D({
  getTextureSize: () =>
    current && !current.isUV
      ? {
          w: current.w,
          h: current.h,
          texture: current,
          skin: /^(sbase|head_diff|uppr_diff|lowr_diff|body_diff)/i.test(current.name),
        }
      : null,
  addTextureLayer: (source, name, binding) => applyArtwork(source, 'PNG 3D · ' + name, binding),
  previewTextureLayer: (binding, preview) => {
    if (!binding && !preview) {
      if (!projectionPreview) return;
      projectionPreview = null;
      applyTexture();
      return;
    }
    if (binding && binding.texture !== current) return;
    const source = document.createElement('canvas');
    source.width = current.w;
    source.height = current.h;
    const layers = current.layers.filter((l) => !binding || l.projectionId !== binding.id);
    if (preview) {
      const projected = document.createElement('canvas');
      projected.width = current.w;
      projected.height = current.h;
      projected
        .getContext('2d')
        .putImageData(new ImageData(preview.pixels, current.w, current.h), 0, 0);
      layers.push({
        ...makeLayer(projected, 'Preview'),
        projectionPixels: preview.pixels,
        preserveSourceAlpha: preview.skin,
      });
    }
    const pixels = composeProjectionLayers(layers, current.w, current.h);
    if (pixels)
      source.getContext('2d').putImageData(new ImageData(pixels, current.w, current.h), 0, 0);
    else drawLayers(source.getContext('2d'), layers, current.w, current.h);
    projectionPreview = {
      id: binding?.id,
      texture: current,
      revision: current.revision,
      canvas: source,
      pixels,
    };
    applyTexture();
  },
  removeTextureLayer: (binding) => {
    if (binding.texture !== current) return;
    const index = current.layers.findIndex((l) => l.projectionId === binding.id);
    if (index < 0) return;
    remember(true);
    current.layers.splice(index, 1);
    current.selected = Math.min(current.selected, current.layers.length - 1);
    renderComposite(true);
    renderLayers();
    renderTextures();
    applyTexture();
  },
  scene,
  viewport,
  camera,
  container: document.querySelector('.inspector'),
  getMeshes: () => {
    const meshes = [];
    model.traverseVisible((o) => {
      if (o.isMesh) meshes.push(o);
    });
    return meshes;
  },
  render: () => renderer?.render(scene, camera),
  toast,
});
function clearModel() {
  sceneStudio?.detach();
  stickers3d.clear();
  pedMaterials.clear();
  model.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
    }
  });
  scene.remove(model);
  model = new THREE.Group();
  scene.add(model);
}
function frame() {
  if (!controls) return;
  let box = new THREE.Box3().setFromObject(model);
  box.union(new THREE.Box3().setFromObject(pedAttachments.group));
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3()),
    sz = box.getSize(new THREE.Vector3()),
    d = Math.max(sz.x, sz.y, sz.z, 0.1);
  controls.target.copy(center);
  camera.position.copy(center).add(new THREE.Vector3(d * 0.9, d * 0.5, d * 2));
  camera.near = Math.max(0.001, d / 1000);
  camera.far = d * 1000;
  camera.updateProjectionMatrix();
  controls.update();
  renderer?.render(scene, camera);
}
function applyTexture() {
  materialMaps.splice(0).forEach((map) => map.dispose());
  if (mapped) {
    mapped.dispose();
    mapped = null;
  }
  if (current && $('apply').checked && (!current.isUV || current.layers?.some((l) => l.visible))) {
    const pixels =
      projectionPreview?.texture === current ? projectionPreview.pixels : current.previewPixels;
    mapped = pixels
      ? new THREE.DataTexture(new Uint8Array(pixels), current.w, current.h, THREE.RGBAFormat)
      : new THREE.CanvasTexture(
          projectionPreview?.texture === current ? projectionPreview.canvas : canvas,
        );
    mapped.needsUpdate = true;
    if (mapped) {
      mapped.flipY = false;
      mapped.wrapS = mapped.wrapT = THREE.RepeatWrapping;
      mapped.generateMipmaps = true;
      mapped.minFilter = THREE.LinearMipmapLinearFilter;
      mapped.anisotropy = Math.min(16, renderer?.capabilities.getMaxAnisotropy() || 1);
      mapped.colorSpace = THREE.SRGBColorSpace;
    }
  }
  const available = workspaceTextures().filter((t) => !t.isUV && t.out?.length === t.w * t.h * 4);
  const embedded = drawableView(modelFile?.drawables || [], drawableIndex)?.embeddedTextures || [];
  const meshes = [];
  model.traverse((o) => {
    if (o.isMesh) meshes.push(o);
  });
  const matching =
    current &&
    meshes.some(
      (o) =>
        editorTextureMatches(o.userData, current, displayedModel?.name) ||
        [
          o.userData.liveryTexture,
          ...Object.values(surfaceReferences(o.userData.surfaceBinding || {})),
        ].some(
          (name) => resolveModelTexture(name, [current], [], displayedModel?.name) === current,
        ),
    );
  const cache = new Map();
  const textureMap = (texture, role = 'color') => {
    if (!texture) return null;
    if (role === 'color' && mapped && texture === current) return mapped;
    if (cache.get(texture)?.has(role)) return cache.get(texture).get(role);
    const map = new THREE.DataTexture(
      new Uint8Array(texture.previewPixels || texture.out),
      texture.w,
      texture.h,
      THREE.RGBAFormat,
    );
    map.flipY = false;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = role === 'data' ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = Math.min(16, renderer?.capabilities.getMaxAnisotropy() || 1);
    map.needsUpdate = true;
    if (!cache.has(texture)) cache.set(texture, new Map());
    cache.get(texture).set(role, map);
    previewMapSources.set(map, texture);
    materialMaps.push(map);
    return map;
  };
  for (const o of meshes) {
    const localEmbedded = modelEmbeddedSources.get(o) || embedded;
    const texture =
      $('apply').checked &&
      resolveEditorDiffuse(o.userData, available, localEmbedded, displayedModel?.name);
    const useCurrent =
      mapped &&
      (editorTextureMatches(o.userData, current, displayedModel?.name) ||
        (!matching && !o.userData.previewDiffuseOverride && !texture));
    let map = useCurrent ? mapped : null;
    if (!map && texture) map = textureMap(texture);
    const livery =
      $('apply').checked &&
      resolveModelTexture(o.userData.liveryTexture, available, localEmbedded, displayedModel?.name);
    const liveryMap = o.geometry.getAttribute('ditashaLiveryUv') ? textureMap(livery) : null;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      m.map = map || m.userData.originalMap || null;
      setVehicleLivery(m, liveryMap);
      setSurfaceMaps(
        m,
        o.geometry.getAttribute('uv')
          ? resolveSurfaceMaps(
              o.userData.surfaceBinding || {},
              available,
              localEmbedded,
              displayedModel?.name,
            )
          : {},
        textureMap,
      );
      m.color?.set(m.map ? 0xffffff : 0xb3bbc8);
      m.wireframe = wire;
      m.needsUpdate = true;
    }
  }
  pedMaterials.apply();
  const missing = [
    ...new Set(
      meshes
        .filter(
          (o) =>
            o.userData.diffuseTexture &&
            !resolveEditorDiffuse(
              o.userData,
              available,
              modelEmbeddedSources.get(o) || embedded,
              displayedModel?.name,
            ),
        )
        .map((o) => o.userData.diffuseTexture),
    ),
  ];
  $('materialBindingStatus').textContent = missing.length
    ? 'Tekstur belum ditemukan: ' +
      missing.join(', ') +
      '. Pilih objek di Scene Studio, lalu pasang tekstur preview.'
    : 'Tekstur memakai nama sampler model. Pemasangan manual hanya mengubah preview.';
  renderer?.render(scene, camera);
}
function showDrawable(index) {
  if (!modelFile) return;
  drawableIndex = index;
  displayedModel = modelFile;
  clearModel();
  const d = drawableView(modelFile.drawables, index);
  if (!d) return;
  for (const [index, g] of d.geometries.entries()) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(g.positions, 3));
    if (g.uvs) geo.setAttribute('uv', new THREE.BufferAttribute(g.uvs, 2));
    if (g.uvs2) geo.setAttribute('ditashaLiveryUv', new THREE.BufferAttribute(g.uvs2, 2));
    geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
    if (g.normals) geo.setAttribute('normal', new THREE.BufferAttribute(g.normals, 3));
    else geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      createModelMaterial(g, {
        color: 0xb3bbc8,
        roughness: 0.75,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
    );
    modelEmbeddedSources.set(mesh, g.sourceEmbeddedTextures || d.embeddedTextures || []);
    mesh.userData.diffuseTexture = g.diffuseTexture || null;
    mesh.userData.liveryTexture = liveryReference(g);
    mesh.userData.surfaceBinding = {
      textureSamplers: g.textureSamplers || [],
      shaderParameters: g.shaderParameters || [],
    };
    const alphaDefault = modelPreviewAlpha(g);
    if (alphaDefault) mesh.material.userData.previewAlphaDefault = alphaDefault;
    if (
      !alphaDefault &&
      (modelAlphaMode(g) === 'opaque' ||
        /^(sbase|head_diff|uppr_diff|lowr_diff|body_diff)/i.test(g.diffuseTexture || ''))
    )
      mesh.material.userData.previewAlphaDefault = { mode: 'opaque', cutoff: 0 };
    mesh.name =
      (g.drawableLabel ? g.drawableLabel + ' · ' : '') +
      'Part ' +
      ((g.part ?? 0) + 1) +
      ' · mesh ' +
      (index + 1) +
      ' · ' +
      (g.diffuseTexture || 'tanpa diffuse');
    model.add(mesh);
  }
  modelReady();
  drawGuide();
  if ($('uvToggle').disabled) toast('Model ini tidak memiliki UV yang dapat digambar.');
}
function modelReady() {
  let tris = 0,
    verts = 0;
  model.traverse((o) => {
    if (o.isMesh) {
      verts += o.geometry.attributes.position.count;
      tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
      for (const m of Array.isArray(o.material) ? o.material : [o.material])
        m.userData.originalMap = m.map;
    }
  });
  $('emptyModel').hidden = true;
  $('snapshot').disabled = !renderer;
  $('modelStats').textContent =
    `${Math.round(tris).toLocaleString('id-ID')} segitiga · ${verts.toLocaleString('id-ID')} vertex`;
  applyTexture();
  const meshes = [];
  model.traverse((o) => {
    if (o.isMesh) meshes.push(o);
  });
  pedMaterials.setMeshes(meshes);
  sceneStudio?.refresh(
    (displayedModel?.name || modelFile?.name || 'model') +
      '|' +
      (displayedModel?.size || modelFile?.size || 0),
  );
  frame();
}
function makeCanvas(t) {
  if (t.canvas) return t;
  const c = document.createElement('canvas');
  c.width = t.w;
  c.height = t.h;
  c.getContext('2d').putImageData(new ImageData(t.out, t.w, t.h), 0, 0);
  t.canvas = c;
  return t;
}
function thumbnailURL(t) {
  const c = document.createElement('canvas');
  if (t.canvas) {
    const ratio = Math.min(1, 96 / t.w, 96 / t.h);
    c.width = Math.max(1, Math.round(t.w * ratio));
    c.height = Math.max(1, Math.round(t.h * ratio));
    c.getContext('2d').drawImage(t.canvas, 0, 0, c.width, c.height);
  } else {
    const thumb = textureThumbnail(t);
    c.width = thumb.w;
    c.height = thumb.h;
    c.getContext('2d').putImageData(new ImageData(thumb.out, thumb.w, thumb.h), 0, 0);
  }
  return c.toDataURL();
}
function refreshFiles() {
  renderTabs();
  const q = $('search').value.toLowerCase();
  $('fileCount').textContent = files.length + ' FILE';
  $('fileList').replaceChildren();
  for (const f of files.filter((f) => f.name.toLowerCase().includes(q))) {
    const b = document.createElement('button');
    b.className = 'file' + (f === activeFile ? ' selected' : '');
    const typ = document.createElement('span');
    typ.className = 'type';
    typ.textContent = f.ext.toUpperCase();
    const text = document.createElement('div'),
      title = document.createElement('strong'),
      small = document.createElement('small');
    title.textContent = f.name;
    title.title = f.name;
    small.textContent = (f.size / 1024).toFixed(0) + ' KB';
    text.append(title, small);
    b.append(typ, text);
    b.onclick = () => selectFile(f);
    const row = document.createElement('div');
    row.className = 'fileline';
    const del = document.createElement('button');
    del.className = 'filedelete';
    del.textContent = '×';
    del.title = 'Hapus file dari workspace';
    del.setAttribute('aria-label', 'Hapus ' + f.name);
    del.onclick = () => removeFile(f);
    row.append(b, del);
    $('fileList').append(row);
  }
}
function options(el, items) {
  el.replaceChildren();
  items.forEach((n, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = n;
    el.append(o);
  });
}
function selectFile(f) {
  activeFile = f;
  setProject('editor', f.name);
  refreshFiles();
  if (f.resource || f.textures) {
    textures.splice(0, textures.length, ...(f.resource?.textures || f.textures));
    renderTextures();
    selectTexture(0);
    $('ytdExport').disabled = !f.resource;
  }
  if (f.drawables) {
    if (displayedModel !== f) pedAttachments.clear();
    modelFile = f;
    const initial = defaultDrawableSelection(f.drawables);
    f.uvTextures ??= [
      ...f.drawables,
      ...(f.ext === 'ydd' && f.drawables.length > 1 ? [drawableView(f.drawables, -1)] : []),
    ].map((d, i) => {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      return {
        name: 'UV · ' + d.name,
        drawableIndex: i === f.drawables.length ? -1 : i,
        w: 2048,
        h: 2048,
        canvas: c,
        out: new Uint8ClampedArray(0),
        format: 'UV MAP',
        isUV: true,
      };
    });
    textures.splice(0, textures.length, ...f.uvTextures);
    renderTextures();
    $('modelTitle').textContent = f.name;
    options(
      $('drawable'),
      f.drawables.map((d) => d.name),
    );
    if (f.ext === 'ydd' && f.drawables.length > 1) {
      const all = document.createElement('option');
      all.value = -1;
      all.textContent = 'Semua drawable';
      $('drawable').append(all);
    }
    $('drawable').value = initial;
    showDrawable(initial);
    selectTexture(initial === -1 ? f.drawables.length : initial);
  }
  if (f.gltf) {
    if (displayedModel !== f) pedAttachments.clear();
    displayedModel = f;
    modelFile = null;
    clearModel();
    model.add(f.gltf.scene.clone(true));
    $('modelTitle').textContent = f.name;
    options($('drawable'), ['GLB model']);
    modelReady();
  }
}
function renderTextures() {
  $('texturestrip').replaceChildren();
  options(
    $('material'),
    textures.map((t) => t.name),
  );
  if (current && textures.includes(current)) $('material').value = textures.indexOf(current);
  textures.forEach((t, i) => {
    const b = document.createElement('button');
    b.className = 'texcard' + (t === current ? ' active' : '');
    const im = document.createElement('img');
    im.src = thumbnailURL(t);
    if (t.isUV) im.style.background = '#3948f0';
    const s = document.createElement('span');
    s.textContent = t.name;
    const small = document.createElement('small');
    small.textContent = `${t.w} × ${t.h} · ${t.format || 'IMAGE'}`;
    s.append(small);
    b.append(im, s);
    b.onclick = () => selectTexture(i);
    $('texturestrip').append(b);
  });
}
function initLayers(t) {
  if (t.layers) return;
  if (!t.isUV) makeCanvas(t);
  t.layers = t.isUV ? [] : [makeLayer(copyCanvas(t.canvas), t.name, t.w, t.h)];
  if (!t.isUV && t.out?.length === t.w * t.h * 4)
    t.layers[0].originalPixels = { w: t.w, h: t.h, data: new Uint8ClampedArray(t.out) };
  t.selected = t.layers.length - 1;
  t.history = [];
  t.future = [];
  t.layers.forEach((l) => (l.kind = t.format === 'IMAGE' ? 'Gambar' : 'YTD'));
}
function selectTexture(i) {
  if (!textures[i]) return;
  gesture = null;
  colorGesture = null;
  hideContext();
  current = textures[i];
  if (
    current.isUV &&
    Number.isInteger(current.drawableIndex) &&
    drawableIndex !== current.drawableIndex
  ) {
    $('drawable').value = current.drawableIndex;
    showDrawable(current.drawableIndex);
  }
  initLayers(current);
  canvas.width = current.w;
  canvas.height = current.h;
  canvas.hidden = false;
  $('canvasStack').hidden = false;
  $('emptyTexture').hidden = true;
  $('textureTitle').textContent = current.name;
  $('dimensions').textContent = `${current.w} × ${current.h}`;
  $('pngExport').disabled = false;
  $('editState').textContent = current.edited
    ? 'Tekstur diubah · belum diekspor'
    : 'Tidak ada perubahan';
  $('material').value = i;
  cropRect = null;
  zoom = 1;
  renderComposite();
  fitCanvas();
  renderLayers();
  drawGuide();
  [...$('texturestrip').children].forEach((b, j) => b.classList.toggle('active', i === j));
  $('ytdExport').disabled = !files.some((f) => f.resource && f.resource.textures.includes(current));
  applyTexture();
}
function fitCanvas() {
  if (!current) return;
  let area = $('canvasarea');
  let ratio =
    Math.max(
      0.001,
      Math.min((area.clientWidth - 40) / current.w, (area.clientHeight - 40) / current.h, 1),
    ) * zoom;
  for (const c of [canvas, $('uvCanvas'), $('selectionCanvas')]) {
    c.style.width = current.w * ratio + 'px';
    c.style.height = current.h * ratio + 'px';
  }
  $('canvasStack').style.width = current.w * ratio + 'px';
  $('canvasStack').style.height = current.h * ratio + 'px';
  $('zoomLabel').textContent = Math.round(zoom * 100) + '%';
  drawSelection();
}
function commit() {
  if (!current) return;
  current.edited = true;
  current.revision = (current.revision || 0) + 1;
  current.canvas.width = current.w;
  current.canvas.height = current.h;
  current.canvas.getContext('2d').drawImage(canvas, 0, 0);
  current.out = current.previewPixels?.slice() || ctx.getImageData(0, 0, current.w, current.h).data;
  dirty = true;
  $('editState').textContent = 'Tekstur diubah · belum diekspor';
  if (mapped) mapped.needsUpdate = true;
}
function snapshotState() {
  return {
    w: current.w,
    h: current.h,
    selected: current.selected,
    layers: current.layers.map((l) => ({
      ...l,
      adjust: { ...normalizeColorAdjust(l.adjust) },
    })),
  };
}
function remember(preservePixels = false) {
  if (!current) return;
  current.history.push(snapshotState());
  if (!preservePixels && current.layers[0]) current.layers[0].originalPixels = null;
  current.future = [];
  if (current.history.length > 8) current.history.shift();
}
async function download(data, name, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  if (window.ditashaDesktop?.saveExport) {
    const result = await window.ditashaDesktop.saveExport({
      name,
      data: new Uint8Array(await blob.arrayBuffer()),
    });
    return result.saved;
  }
  const u = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 10000);
  return true;
}
function png(c, name) {
  return new Promise((resolve) =>
    c.toBlob(async (b) => {
      if (!b) {
        resolve(false);
        return;
      }
      try {
        resolve(await download(b, name, 'image/png'));
      } catch (e) {
        toast(e.message);
        resolve(false);
      }
    }, 'image/png'),
  );
}
function workspaceTextures(state) {
  const fs = state?.files || files;
  return [...new Set(fs.flatMap((f) => f.resource?.textures || f.textures || f.uvTextures || []))];
}
function textureUnsaved(t) {
  return (t.revision || 0) > (t.savedRevision || 0);
}
function refreshDirty() {
  dirty = workspaceTextures().some(textureUnsaved);
  if (current)
    $('editState').textContent = textureUnsaved(current)
      ? 'Tekstur diubah · belum disimpan'
      : 'Semua perubahan tersimpan';
}
function markSaved(t, revision) {
  t.savedRevision = revision;
  t.edited = textureUnsaved(t);
  refreshDirty();
}
async function imageTexture(file) {
  const bitmap = await createImageBitmap(file);
  if (!validSize(bitmap.width, bitmap.height)) {
    const { width, height } = bitmap;
    bitmap.close();
    throw Error(
      `Ukuran gambar tidak didukung: ${width}×${height} px. Maksimum 8192×8192 px (67,1 megapiksel).`,
    );
  }
  const c = document.createElement('canvas');
  c.width = bitmap.width;
  c.height = bitmap.height;
  const imageContext = c.getContext('2d', { willReadFrequently: true });
  if (!imageContext) {
    bitmap.close();
    throw Error('Browser tidak dapat membuat canvas untuk gambar ini.');
  }
  try {
    imageContext.drawImage(bitmap, 0, 0);
    const pixels = imageContext.getImageData(0, 0, c.width, c.height).data;
    return {
      name: file.name,
      w: c.width,
      h: c.height,
      canvas: c,
      out: pixels,
      format: 'IMAGE',
    };
  } finally {
    bitmap.close();
  }
}
const reusablePreviews = new WeakMap();
async function loadFiles(list, { reuse = false } = {}) {
  for (const file of list) {
    const cached = reuse && reusablePreviews.get(file);
    if (cached && files.includes(cached)) {
      selectFile(cached);
      continue;
    }
    $('fileLoading').hidden = false;
    $('fileLoadingName').textContent = 'Membuka ' + file.name + '…';
    await new Promise((resolve) => setTimeout(resolve, 20));
    try {
      if (file.size > (/\.ytd$/i.test(file.name) ? MAX_YTD_INPUT_BYTES : 64 * 1024 ** 2))
        throw Error('File terlalu besar: YTD maksimum 256 MB; format lain 64 MB.');
      const ext = file.name.split('.').pop().toLowerCase(),
        f = { name: file.name, ext, size: file.size };
      toast('Membuka ' + file.name + '…');
      if (ext === 'ytd') {
        f.resource = await decodeResource('ytd', await file.arrayBuffer(), {
          maxDecodedBytes:
            MAX_DECODED_TEXTURE_BYTES -
            workspaceTextures().reduce((n, t) => n + t.out.byteLength, 0),
        });
        f.resource.textures.forEach((t) => {
          t.dictionary = f.name;
        });
      } else if (['ydd', 'ydr', 'yft'].includes(ext)) {
        f.drawables = await decodeResource(ext, await file.arrayBuffer());
      } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
        f.textures = [await imageTexture(file)];
      } else if (ext === 'glb') {
        f.gltf = await new GLTFLoader().parseAsync(await file.arrayBuffer(), '');
      } else if (ext === 'dds') {
        f.textures = [makeCanvas(readDds(await file.arrayBuffer(), file.name))];
      } else throw Error('Pilih YFT, YDD, YDR, YTD, GLB, PNG, JPG atau WebP.');
      files.push(f);
      if (reuse) reusablePreviews.set(file, f);
      if (f.textures && current) {
        addTextureLayer(f.textures[0]);
        refreshFiles();
      } else selectFile(f);
      toast(file.name + ' berhasil dibuka.');
    } catch (e) {
      toast('Gagal membuka ' + file.name + ': ' + e.message);
    } finally {
      $('fileLoading').hidden = true;
    }
  }
  $('fileInput').value = '';
}
$('open').onclick = $('openTexture').onclick = () => $('fileInput').click();
$('fileInput').onchange = (e) => loadFiles(e.target.files);
$('drop').onclick = (e) => {
  if (e.target !== $('fileInput')) {
    e.preventDefault();
    $('fileInput').click();
  }
};
document.addEventListener('dragover', (e) => {
  e.preventDefault();
  $('drop').classList.add('drag');
});
document.addEventListener('dragleave', () => $('drop').classList.remove('drag'));
document.addEventListener('drop', (e) => {
  e.preventDefault();
  $('drop').classList.remove('drag');
  loadFiles(e.dataTransfer.files);
});
$('search').oninput = refreshFiles;
$('zoomIn').onclick = () => {
  zoom = Math.min(zoom * 1.25, 8);
  fitCanvas();
};
$('zoomOut').onclick = () => {
  zoom = Math.max(zoom / 1.25, 0.25);
  fitCanvas();
};
window.addEventListener('resize', fitCanvas);
$('replace').onclick = () => {
  if (!current) {
    toast('Buka tekstur terlebih dahulu.');
    return;
  }
  $('replaceInput').click();
};
$('pngExport').onclick = async () => {
  if (!current) return;
  finishGesture();
  const t = current,
    revision = t.revision || 0;
  const copy = copyCanvas(canvas);
  if (await png(copy, t.name.replace(/\.[^.]+$/, '') + '.png')) {
    markSaved(t, revision);
    toast('PNG berhasil disimpan.');
  }
};
$('ytdExport').onclick = async () => {
  try {
    finishGesture();
    const f = files.find((f) => f.resource && f.resource.textures.includes(current));
    if (!f) throw Error('Buka YTD terlebih dahulu.');
    const mode = $('ytdMode').value === 'dxt' ? 'dxt' : 'bgra',
      revisions = f.resource.textures.map((t) => [t, t.revision || 0]),
      base = writeYtd(f.resource, f.resource.textures);
    let bytes = base,
      optimized = null;
    $('ytdExport').disabled = true;
    if (mode === 'dxt') {
      toast('Mengompresi YTD ke DXT1/DXT5 + mipmap…');
      optimized = await decodeResource('optimize-ytd', base.buffer, { maxSize: 8192 });
      bytes = optimized.bytes;
    }
    if (
      await download(bytes, f.name.replace(/\.ytd$/i, '_edited.ytd'), 'application/octet-stream')
    ) {
      revisions.forEach(([t, revision]) => markSaved(t, revision));
      const message =
        mode === 'bgra'
          ? 'YTD berhasil disimpan · BGRA / 1 mipmap.'
          : optimized.changed || optimized.repacked
            ? 'YTD berhasil disimpan · DXT1/5 + mipmap' +
              (optimized.preservedReason ? ' · sebagian dipertahankan' : '') +
              '.'
            : 'YTD berhasil disimpan · format dipertahankan karena kompresi tidak memperkecil data.';
      toast(message);
    }
  } catch (e) {
    toast(e.message);
  } finally {
    $('ytdExport').disabled =
      !current || !files.some((f) => f.resource && f.resource.textures.includes(current));
  }
};
$('material').onchange = (e) => selectTexture(Number(e.target.value));
$('drawable').onchange = (e) => {
  if (!modelFile) return;
  const i = Number(e.target.value);
  if (current?.isUV && modelFile.uvTextures?.includes(current)) {
    textures.splice(0, textures.length, ...modelFile.uvTextures);
    renderTextures();
    selectTexture(i === -1 ? modelFile.drawables.length : i);
  }
  if (drawableIndex !== i) showDrawable(i);
};
$('apply').onchange = applyTexture;
$('bindPreviewTexture').onclick = () => {
  const object = sceneStudio?.selectedObject();
  if (!object?.isMesh || !model.children.includes(object))
    return toast('Pilih mesh model di Scene Studio terlebih dahulu.');
  if (!current || current.isUV) return toast('Pilih tekstur YTD atau gambar terlebih dahulu.');
  object.userData.previewDiffuseOverride = { name: current.name, dictionary: current.dictionary };
  $('apply').checked = true;
  applyTexture();
  toast('Tekstur dipasang ke objek untuk preview. Nama sampler YDD tidak diubah.');
};
$('resetPreviewTexture').onclick = () => {
  const object = sceneStudio?.selectedObject();
  if (!object?.isMesh || !model.children.includes(object))
    return toast('Pilih mesh model di Scene Studio terlebih dahulu.');
  delete object.userData.previewDiffuseOverride;
  applyTexture();
};
$('reset').onclick = frame;
$('wire').onclick = () => {
  wire = !wire;
  $('wire').classList.toggle('active', wire);
  pedAttachments.setWireframe(wire);
  model.traverse((o) => {
    if (o.isMesh)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.wireframe = wire;
  });
};
$('snapshot').onclick = () => {
  if (renderer) {
    sceneStudio.cleanCapture(() => png(renderer.domElement, 'ditasha-model-preview.png'));
  }
};
$('help').onclick = () => $('helpDialog').showModal();
$('closeHelp').onclick = () => $('helpDialog').close();
window.addEventListener('beforeunload', (e) => {
  if (unsavedItems().length) {
    e.preventDefault();
    e.returnValue = '';
  }
});
if (document.modelContext?.registerTool) {
  const lifecycle = new AbortController();
  const register = (tool) => {
    try {
      Promise.resolve(document.modelContext.registerTool(tool, { signal: lifecycle.signal })).catch(
        () => {},
      );
    } catch {}
  };
  register({
    name: 'read_asset_workspace',
    description: 'Read the currently opened files, texture names and model availability.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => ({
      files: files.map((f) => ({ name: f.name, type: f.ext })),
      textures: textures.map((t) => ({ name: t.name, width: t.w, height: t.h })),
      selectedTexture: current?.name ?? null,
      layers:
        current?.layers?.map((l) => ({
          name: l.name,
          kind: l.kind,
          flipX: l.flipX,
          flipY: l.flipY,
          opacity: l.opacity,
        })) || [],
      modelLoaded: model.children.length > 0,
    }),
  });
  register({
    name: 'select_preview_texture',
    description:
      'Select an already loaded texture and apply it to the visible preview when enabled.',
    inputSchema: {
      type: 'object',
      properties: { index: { type: 'integer', minimum: 0 } },
      required: ['index'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: (input) => {
      if (
        !input ||
        !Number.isInteger(input.index) ||
        input.index < 0 ||
        input.index >= textures.length
      )
        throw Error('Invalid texture index.');
      selectTexture(input.index);
      return { selected: current.name, width: current.w, height: current.h };
    },
  });
  window.addEventListener('pagehide', () => lifecycle.abort(), { once: true });
}
function copyCanvas(c) {
  const result = document.createElement('canvas');
  result.width = c.width;
  result.height = c.height;
  result.getContext('2d').drawImage(c, 0, 0);
  return result;
}
function selectedLayer() {
  return current?.layers?.[current.selected];
}
function renderComposite(mark = false) {
  if (!current) return;
  if (canvas.width !== current.w || canvas.height !== current.h) {
    canvas.width = current.w;
    canvas.height = current.h;
  }
  current.previewPixels = composeProjectionLayers(current.layers, current.w, current.h);
  if (current.previewPixels)
    ctx.putImageData(new ImageData(current.previewPixels, current.w, current.h), 0, 0);
  else drawLayers(ctx, current.layers, current.w, current.h);
  if (mapped?.isDataTexture) {
    mapped.image = {
      data: new Uint8Array(
        current.previewPixels || ctx.getImageData(0, 0, current.w, current.h).data,
      ),
      width: current.w,
      height: current.h,
    };
  }
  if (mapped) mapped.needsUpdate = true;
  // Native data-role maps are separate linear textures, so refresh them too.
  let surfacePixels;
  for (const map of materialMaps)
    if (previewMapSources.get(map) === current) {
      surfacePixels ||= new Uint8Array(
        current.previewPixels || ctx.getImageData(0, 0, current.w, current.h).data,
      );
      map.image = { data: surfacePixels, width: current.w, height: current.h };
      map.needsUpdate = true;
    }
  drawSelection();
  syncTransform();
  if (mark) commit();
}
function syncTransform() {
  canvasStudio?.sync();
  const l = selectedLayer();
  $('layerName').disabled = !l;
  $('layerName').value = l?.name || '';
  for (const id of ['mirrorX', 'mirrorY', 'duplicateLayer', 'opacity', 'layerUp', 'layerDown'])
    $(id).disabled = !l;
  $('mirrorX').classList.toggle('active', !!l?.flipX);
  $('mirrorY').classList.toggle('active', !!l?.flipY);
  $('opacity').value = Math.round((l?.opacity ?? 1) * 100);
  $('opacityValue').textContent = $('opacity').value + '%';
  const adjust = normalizeColorAdjust(l?.adjust),
    adjusted = hasColorAdjust(adjust);
  for (const [id, key, suffix] of [
    ['brightness', 'brightness', '%'],
    ['contrast', 'contrast', '%'],
    ['saturation', 'saturation', '%'],
    ['hue', 'hue', '°'],
  ]) {
    $(id).value = adjust[key];
    $(id + 'Value').textContent = adjust[key] + suffix;
  }
  $('resetColor').disabled = !l || !!l.locked || !adjusted;
  $('resetColor').classList.toggle('active', adjusted);
  $('undo').disabled = !current?.history?.length;
  $('redo').disabled = !current?.future?.length;
  $('layerAngle').disabled = !l;
  $('layerAngle').value = l ? Math.round(l.angle || 0) : 0;
  $('rotateLeft').disabled = $('rotateRight').disabled = !l;
  for (const [id, key] of [
    ['layerX', 'x'],
    ['layerY', 'y'],
    ['layerW', 'w'],
    ['layerH', 'h'],
  ]) {
    $(id).disabled = !l;
    $(id).value = l ? Math.round(l[key]) : 0;
  }
  $('deleteLayer').disabled = !l;
  $('fitImage').disabled = !l || l.locked;
  for (const id of [
    'layerName',
    'layerX',
    'layerY',
    'layerW',
    'layerH',
    'layerAngle',
    'rotateLeft',
    'rotateRight',
    'mirrorX',
    'mirrorY',
    'opacity',
    'brightness',
    'contrast',
    'saturation',
    'hue',
    'deleteLayer',
  ])
    $(id).disabled = !l || l.locked;
  $('applyCrop').hidden = !cropRect;
  $('cancelCrop').hidden = !cropRect;
}
function renderLayers() {
  if (!current) {
    $('layers').replaceChildren();
    $('layerCount').textContent = 0;
    syncTransform();
    return;
  }
  $('layers').replaceChildren();
  $('layerCount').textContent = current.layers.length;
  [...current.layers]
    .map((l, i) => ({ l, i }))
    .reverse()
    .forEach(({ l, i }) => {
      const row = document.createElement('div');
      row.className = 'layeritem' + (i === current.selected ? ' selected' : '');
      const vis = document.createElement('button');
      vis.className = 'visibility';
      vis.textContent = l.visible ? '◉' : '○';
      vis.title = l.visible ? 'Sembunyikan layer' : 'Tampilkan layer';
      vis.onclick = () => {
        remember();
        l.visible = !l.visible;
        refreshEdit();
      };
      const b = document.createElement('button');
      b.className = 'layerselect';
      b.title = l.name;
      const img = document.createElement('img');
      img.className = 'layerthumb';
      img.src = l.source.toDataURL();
      img.style.filter = colorFilter(l.adjust);
      const text = document.createElement('span');
      text.className = 'layercopy';
      const name = document.createElement('strong');
      name.textContent = l.name;
      const type = document.createElement('small');
      type.textContent =
        (l.kind || 'Gambar') +
        (l.locked ? ' · Terkunci' : '') +
        (l.mask ? ' · Mask' : '') +
        (hasColorAdjust(l.adjust) ? ' · Warna' : '') +
        (l.blend && l.blend !== 'source-over' ? ' · ' + l.blend : '');
      row.oncontextmenu = (e) => {
        e.preventDefault();
        current.selected = i;
        renderLayers();
        drawSelection();
        showContext(e);
      };
      text.append(name, type);
      b.append(img, text);
      b.onclick = () => {
        current.selected = i;
        cropRect = null;
        setMode('move');
        renderComposite();
        renderLayers();
      };
      const del = document.createElement('button');
      del.className = 'layerdelete';
      del.textContent = '×';
      del.title = 'Hapus layer';
      del.setAttribute('aria-label', 'Hapus layer ' + l.name);
      del.onclick = () => deleteLayerAt(i);
      row.append(vis, b, del);
      $('layers').append(row);
    });
  syncTransform();
}
function drawGuide() {
  const uv = $('uvCanvas');
  if (!current) return;
  uv.width = current.w;
  uv.height = current.h;
  const d = drawableView(modelFile?.drawables || [], drawableIndex);
  if (d) {
    const n = drawUV(uv.getContext('2d'), d.geometries, current.w, current.h);
    $('uvToggle').disabled = !n;
    uv.style.opacity = current.layers?.some((l) => l.visible) ? '.3' : '1';
  } else {
    $('uvToggle').disabled = true;
  }
  uv.hidden = !$('uvToggle').checked;
}
function drawSelection() {
  if (!current) return;
  const c = $('selectionCanvas');
  if (c.width !== current.w || c.height !== current.h) {
    c.width = current.w;
    c.height = current.h;
  }
  const cctx = c.getContext('2d');
  cctx.clearRect(0, 0, c.width, c.height);
  const ratio = (canvas.getBoundingClientRect().width || canvas.width) / canvas.width,
    px = 1 / ratio,
    l = selectedLayer();
  if (mode === 'move' && l?.visible) {
    cctx.save();
    cctx.translate(l.x + l.w / 2, l.y + l.h / 2);
    cctx.rotate(((l.angle || 0) * Math.PI) / 180);
    cctx.strokeStyle = '#ffab6d';
    cctx.lineWidth = 1.5 * px;
    cctx.setLineDash([5 * px, 3 * px]);
    cctx.strokeRect(-l.w / 2, -l.h / 2, l.w, l.h);
    cctx.setLineDash([]);
    cctx.fillStyle = '#ff914d';
    for (const [hx, hy] of resizeHandles) {
      cctx.fillStyle = l.locked ? '#857b81' : '#e2bb76';
      cctx.fillRect((hx - 0.5) * l.w - 5 * px, (hy - 0.5) * l.h - 5 * px, 10 * px, 10 * px);
      cctx.strokeRect((hx - 0.5) * l.w - 5 * px, (hy - 0.5) * l.h - 5 * px, 10 * px, 10 * px);
    }
    cctx.beginPath();
    cctx.moveTo(0, -l.h / 2);
    cctx.lineTo(0, -l.h / 2 - 24 * px);
    cctx.stroke();
    cctx.beginPath();
    cctx.arc(0, -l.h / 2 - 24 * px, 6 * px, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }
  if (cropRect) {
    cctx.strokeStyle = '#66b0ff';
    cctx.lineWidth = 2 * px;
    cctx.fillStyle = '#5285ff33';
    cctx.fillRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    cctx.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
  }
}
function setMode(m) {
  mode = m;
  brush = m === 'brush';
  for (const id of ['move', 'crop', 'brush', 'eraser', 'eyedropper'])
    $(id)?.classList.toggle('active', id === m);
  canvas.style.cursor = m === 'move' ? 'move' : 'crosshair';
  document
    .querySelector('.toolbar')
    .classList.toggle('paintmode', m === 'brush' || m === 'eraser' || m.startsWith('mask-'));
  $('csMaskHide')?.classList.toggle('active', m === 'mask-hide');
  $('csMaskReveal')?.classList.toggle('active', m === 'mask-reveal');
  document.querySelector('.toolbar').classList.toggle('erasemode', m === 'eraser');
  $('toolHint').textContent = m.startsWith('mask-')
    ? 'Lukis mask untuk menyembunyikan atau memulihkan gambar sumber. Undo tersedia.'
    : m === 'eyedropper'
      ? 'Klik kanvas untuk mengambil warna komposit (tanpa garis UV).'
      : m === 'crop'
        ? 'Tarik area crop, lalu pilih Terapkan crop.'
        : m === 'eraser'
          ? 'Hapus bagian layer terpilih.'
          : m === 'brush'
            ? 'Lukis di kanvas dengan warna dan ukuran kuas.'
            : 'Resize dari 8 titik · klik kanan untuk aksi layer.';
  drawSelection();
}
function point(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * current.w) / r.width,
    y: ((e.clientY - r.top) * current.h) / r.height,
  };
}
function brushAt(p) {
  const l = selectedLayer(),
    c = l.source.getContext('2d');
  c.fillStyle = $('color').value;
  c.beginPath();
  c.arc(p.x, p.y, Number($('size').value) / 2, 0, Math.PI * 2);
  c.fill();
  renderComposite();
}
canvas.onpointerdown = (e) => {
  if (!current || e.button !== 0) return;
  hideContext();
  const p = point(e);
  if (mode === 'move' && canvasStudio?.autoSelect()) {
    for (let i = current.layers.length - 1; i >= 0; i--) {
      const layer = current.layers[i],
        q = localPoint(layer, p);
      if (
        layer.visible &&
        !layer.locked &&
        q.x >= 0 &&
        q.y >= 0 &&
        q.x <= layer.w &&
        q.y <= layer.h
      ) {
        current.selected = i;
        renderLayers();
        break;
      }
    }
  }
  const l = selectedLayer();
  if (l?.locked && mode !== 'brush') {
    toast('Layer terkunci. Buka kunci lewat klik kanan.');
    return;
  }
  if (mode.startsWith('mask-')) {
    if (!l) return toast('Pilih layer terlebih dahulu.');
    remember();
    if (l.mask) l.mask = copyCanvas(l.mask);
    else {
      l.mask = document.createElement('canvas');
      l.mask.width = l.source.width;
      l.mask.height = l.source.height;
      const c = l.mask.getContext('2d');
      c.fillStyle = '#fff';
      c.fillRect(0, 0, l.mask.width, l.mask.height);
    }
    gesture = { type: 'mask', reveal: mode === 'mask-reveal', last: p };
    maskAt(l, p, Number($('size').value) / 2, gesture.reveal);
    renderComposite();
  } else if (mode === 'eraser') {
    if (!l) {
      toast('Pilih layer yang ingin dihapus bagiannya.');
      return;
    }
    remember();
    l.source = copyCanvas(l.source);
    gesture = { type: 'eraser' };
    eraseAt(l, p, Number($('size').value) / 2);
    renderComposite();
  } else if (mode === 'brush') {
    remember();
    let last = current.layers.at(-1);
    if (
      last?.locked ||
      last?.name !== 'Kuas' ||
      last.source.width !== current.w ||
      last.source.height !== current.h ||
      last.x !== 0 ||
      last.y !== 0 ||
      last.w !== current.w ||
      last.h !== current.h ||
      last.sx !== 0 ||
      last.sy !== 0 ||
      last.angle ||
      last.flipX ||
      last.flipY ||
      last.opacity !== 1
    ) {
      const c = document.createElement('canvas');
      c.width = current.w;
      c.height = current.h;
      last = makeLayer(c, 'Kuas');
      current.layers.push(last);
    }
    current.selected = current.layers.length - 1;
    last.source = copyCanvas(last.source);
    gesture = { type: 'brush' };
    brushAt(p);
    renderLayers();
  } else if (mode === 'crop') {
    if (!l) {
      toast('Tambahkan atau pilih gambar terlebih dahulu.');
      return;
    }
    cropRect = { x: p.x, y: p.y, w: 0, h: 0 };
    gesture = { type: 'crop', start: p };
  } else {
    if (!l?.visible) {
      toast('Tambahkan atau pilih layer gambar.');
      return;
    }
    const px = current.w / canvas.getBoundingClientRect().width,
      tolerance = 14 * px,
      local = localPoint(l, p),
      knob = layerPoint(l, l.w / 2, -24 * px),
      rotate = Math.hypot(p.x - knob.x, p.y - knob.y) < 12 * px,
      handle = resizeHandles.findIndex(
        ([hx, hy]) => Math.hypot(local.x - hx * l.w, local.y - hy * l.h) < tolerance,
      ),
      resize = handle >= 0;
    if (!rotate && !resize && (local.x < 0 || local.x > l.w || local.y < 0 || local.y > l.h))
      return;
    remember();
    gesture = {
      type: rotate ? 'rotate' : resize ? 'resize' : 'move',
      start: p,
      handle,
      layer: { ...l },
      startAngle: Math.atan2(p.y - l.y - l.h / 2, p.x - l.x - l.w / 2),
    };
  }
  canvas.setPointerCapture(e.pointerId);
  e.preventDefault();
};
canvas.onpointermove = (e) => {
  if (!gesture || !current) return;
  const p = point(e);
  if (gesture.type === 'mask') {
    maskAt(selectedLayer(), p, Number($('size').value) / 2, gesture.reveal, gesture.last);
    gesture.last = p;
    renderComposite();
    return;
  }
  if (gesture.type === 'eraser') {
    eraseAt(selectedLayer(), p, Number($('size').value) / 2);
    renderComposite();
    return;
  }
  if (gesture.type === 'brush') {
    brushAt(p);
    return;
  }
  if (gesture.type === 'crop') {
    cropRect = normalizeRect(gesture.start, p);
    drawSelection();
    syncTransform();
    return;
  }
  const l = selectedLayer(),
    origin = gesture.layer,
    dx = p.x - gesture.start.x,
    dy = p.y - gesture.start.y;
  if (gesture.type === 'move') {
    const snap = canvasStudio?.snap() && !e.altKey ? 8 : 1;
    l.x = Math.round((origin.x + dx) / snap) * snap;
    l.y = Math.round((origin.y + dy) / snap) * snap;
  } else if (gesture.type === 'rotate') {
    let angle = normalizedAngle(
      (origin.angle || 0) +
        ((Math.atan2(p.y - origin.y - origin.h / 2, p.x - origin.x - origin.w / 2) -
          gesture.startAngle) *
          180) /
          Math.PI,
    );
    l.angle = e.shiftKey ? Math.round(angle / 15) * 15 : angle;
  } else Object.assign(l, resizeFromHandle(origin, dx, dy, gesture.handle, $('lockRatio').checked));
  renderComposite();
};
function finishGesture() {
  if (!gesture) return;
  if (gesture.type !== 'crop') {
    commit();
    renderTextures();
    renderLayers();
    drawGuide();
    applyTexture();
  }
  gesture = null;
  syncTransform();
}
canvas.onpointerup = finishGesture;
canvas.onpointercancel = finishGesture;
$('move').onclick = () => setMode('move');
$('crop').onclick = () => setMode('crop');
$('brush').onclick = () => setMode('brush');
function restoreState(state) {
  colorGesture = null;
  current.w = state.w;
  current.h = state.h;
  current.layers = state.layers;
  current.selected = state.selected;
  cropRect = null;
  refreshEdit();
  fitCanvas();
  $('dimensions').textContent = `${current.w} × ${current.h}`;
}
$('undo').onclick = () => {
  if (!current) return;
  const state = current.history.pop();
  if (!state) {
    toast('Tidak ada perubahan untuk diurungkan.');
    return;
  }
  current.future.push(snapshotState());
  restoreState(state);
};
$('redo').onclick = () => {
  if (!current) return;
  const state = current.future.pop();
  if (!state) return;
  current.history.push(snapshotState());
  restoreState(state);
};
for (const [id, key] of [
  ['layerX', 'x'],
  ['layerY', 'y'],
  ['layerW', 'w'],
  ['layerH', 'h'],
]) {
  $(id).onchange = () => {
    const l = selectedLayer(),
      n = Number($(id).value);
    if (!l || !Number.isFinite(n) || Math.abs(n) > 32768 || (['w', 'h'].includes(key) && n < 1)) {
      syncTransform();
      toast('Masukkan ukuran atau posisi yang valid.');
      return;
    }
    remember();
    if ($('lockRatio').checked && key === 'w') l.h = (n * l.h) / l.w;
    if ($('lockRatio').checked && key === 'h') l.w = (n * l.w) / l.h;
    l[key] = n;
    renderComposite(true);
    renderTextures();
  };
}
$('fitImage').onclick = () => {
  const l = selectedLayer();
  if (!l) return;
  remember();
  const a = ((l.angle || 0) * Math.PI) / 180,
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a)),
    ratio = Math.min(current.w / (l.sw * c + l.sh * s), current.h / (l.sw * s + l.sh * c));
  l.w = l.sw * ratio;
  l.h = l.sh * ratio;
  l.x = (current.w - l.w) / 2;
  l.y = (current.h - l.h) / 2;
  renderComposite(true);
  renderTextures();
};
$('applyCrop').onclick = () => {
  const l = selectedLayer();
  if (!l || !cropRect) return;
  try {
    const cropped = cropLayer(bakeRotation(l), cropRect);
    remember();
    current.layers[current.selected] = cropped;
    cropRect = null;
    setMode('move');
    renderComposite(true);
    renderTextures();
    renderLayers();
    toast('Gambar dipotong. Ukuran kanvas tetap.');
  } catch (e) {
    toast(e.message);
  }
};
$('cancelCrop').onclick = () => {
  cropRect = null;
  syncTransform();
  setMode('move');
};
$('deleteLayer').onclick = () => current && deleteLayerAt(current.selected);
function addTextureLayer(t) {
  if (!current) return;
  makeCanvas(t);
  initLayers(current);
  remember();
  const l = makeLayer(copyCanvas(t.canvas), t.name),
    ratio = Math.min(current.w / t.w, current.h / t.h, 1);
  l.kind = t.kind || 'Gambar';
  l.w = t.w * ratio;
  l.h = t.h * ratio;
  l.x = (current.w - l.w) / 2;
  l.y = (current.h - l.h) / 2;
  current.layers.push(l);
  current.selected = current.layers.length - 1;
  setMode('move');
  renderComposite(true);
  renderLayers();
  renderTextures();
  drawGuide();
  applyTexture();
}
$('addImage').onclick = $('addImageSidebar').onclick = () => $('addInput').click();
$('addInput').onchange = async (e) => {
  for (const f of e.target.files) {
    try {
      if (f.size > (/\.ytd$/i.test(f.name) ? MAX_YTD_INPUT_BYTES : 64 * 1024 ** 2))
        throw Error('File terlalu besar: YTD maksimum 256 MB; format lain 64 MB.');
      if (f.name.toLowerCase().endsWith('.ytd')) {
        if (pendingYtd) throw Error('Pilih tekstur dari satu YTD terlebih dahulu.');
        const resource = await decodeResource('ytd', await f.arrayBuffer(), {
          maxDecodedBytes:
            MAX_DECODED_TEXTURE_BYTES -
            workspaceTextures().reduce((n, t) => n + t.out.byteLength, 0),
        });
        openYtdLayers({ name: f.name, ext: 'ytd', size: f.size, resource });
        continue;
      }
      const t = await imageTexture(f);
      if (current) addTextureLayer(t);
      else {
        const item = {
          name: f.name,
          ext: f.name.split('.').pop().toLowerCase(),
          size: f.size,
          textures: [t],
        };
        files.push(item);
        selectFile(item);
      }
    } catch (err) {
      toast(err.message);
    }
  }
  e.target.value = '';
};
$('replaceInput').onchange = async (e) => {
  try {
    const f = e.target.files[0];
    if (!f || !current) return;
    const t = await imageTexture(f);
    if (!selectedLayer()) {
      addTextureLayer(t);
      return;
    }
    if (selectedLayer().locked) {
      toast('Buka kunci layer sebelum menggantinya.');
      return;
    }
    remember();
    const l = selectedLayer();
    current.layers[current.selected] = {
      ...l,
      name: t.name,
      source: copyCanvas(t.canvas),
      sx: 0,
      sy: 0,
      sw: t.w,
      sh: t.h,
      mask: l.mask
        ? (() => {
            const c = document.createElement('canvas');
            c.width = t.w;
            c.height = t.h;
            c.getContext('2d').drawImage(l.mask, 0, 0, t.w, t.h);
            return c;
          })()
        : null,
    };
    renderComposite(true);
    renderLayers();
    renderTextures();
    drawGuide();
    applyTexture();
    toast('Gambar diganti pada posisi dan ukuran yang sama.');
  } catch (err) {
    toast(err.message);
  } finally {
    e.target.value = '';
  }
};
$('uvToggle').onchange = () => drawGuide();
$('canvasSize').onclick = () => {
  if (!current) {
    toast('Buka model atau tekstur terlebih dahulu.');
    return;
  }
  $('canvasW').value = current.w;
  $('canvasH').value = current.h;
  $('sizeError').textContent = '';
  $('sizeDialog').showModal();
};
$('cancelSize').onclick = () => $('sizeDialog').close();
$('confirmSize').onclick = () => {
  const w = Number($('canvasW').value),
    h = Number($('canvasH').value);
  if (!validSize(w, h)) {
    $('sizeError').textContent =
      'Gunakan 1–8192 px per sisi, maksimum 8192×8192 px (67,1 megapiksel).';
    return;
  }
  remember();
  const sx = w / current.w,
    sy = h / current.h;
  for (const l of current.layers) {
    l.x *= sx;
    l.y *= sy;
    l.w *= sx;
    l.h *= sy;
  }
  current.w = w;
  current.h = h;
  cropRect = null;
  renderComposite(true);
  drawGuide();
  fitCanvas();
  renderTextures();
  renderLayers();
  $('dimensions').textContent = `${w} × ${h}`;
  applyTexture();
  $('sizeDialog').close();
};
setMode('move');
$('uvToggle').disabled = true;
syncTransform();

function bakeRotation(l) {
  if (!normalizedAngle(l.angle || 0) && !l.flipX && !l.flipY) return l;
  const bounds = layerBounds(l);
  if (!validSize(bounds.w, bounds.h)) throw Error('Perkecil gambar sebelum melakukan crop.');
  const c = document.createElement('canvas');
  c.width = bounds.w;
  c.height = bounds.h;
  drawLayers(
    c.getContext('2d'),
    [
      {
        ...l,
        mask: null,
        blend: 'source-over',
        x: l.x - bounds.x,
        y: l.y - bounds.y,
        visible: true,
        opacity: 1,
        adjust: undefined,
      },
    ],
    bounds.w,
    bounds.h,
  );
  let mask = null;
  if (l.mask) {
    mask = document.createElement('canvas');
    mask.width = bounds.w;
    mask.height = bounds.h;
    drawLayers(
      mask.getContext('2d'),
      [
        {
          ...l,
          source: l.mask,
          mask: null,
          blend: 'source-over',
          x: l.x - bounds.x,
          y: l.y - bounds.y,
          visible: true,
          opacity: 1,
          adjust: undefined,
        },
      ],
      bounds.w,
      bounds.h,
    );
  }
  return {
    ...makeLayer(c, l.name),
    mask,
    blend: l.blend || 'source-over',
    x: bounds.x,
    y: bounds.y,
    visible: l.visible,
    opacity: l.opacity,
    adjust: { ...normalizeColorAdjust(l.adjust) },
    kind: l.kind,
  };
}
function rotateBy(degrees) {
  const l = selectedLayer();
  if (!l) return;
  remember();
  l.angle = normalizedAngle((l.angle || 0) + degrees);
  renderComposite(true);
  renderTextures();
}
$('layerAngle').onchange = () => {
  const l = selectedLayer(),
    a = Number($('layerAngle').value);
  if (!l || !Number.isFinite(a)) {
    syncTransform();
    return;
  }
  remember();
  l.angle = normalizedAngle(a);
  renderComposite(true);
  renderTextures();
};
$('rotateLeft').onclick = () => rotateBy(-90);
$('rotateRight').onclick = () => rotateBy(90);

function refreshEdit() {
  renderComposite(true);
  renderLayers();
  renderTextures();
  drawGuide();
  applyTexture();
}
function deleteLayerAt(i) {
  if (!current || i < 0 || i >= current.layers.length || current.layers[i].locked) return;
  remember();
  current.layers.splice(i, 1);
  current.selected = Math.min(current.selected, current.layers.length - 1);
  cropRect = null;
  refreshEdit();
}
$('eraser').onclick = () => setMode('eraser');
for (const [id, key] of [
  ['mirrorX', 'flipX'],
  ['mirrorY', 'flipY'],
])
  $(id).onclick = () => {
    const l = selectedLayer();
    if (!l) return;
    remember();
    l[key] = !l[key];
    refreshEdit();
  };
$('opacity').onchange = () => {
  const l = selectedLayer();
  if (!l) return;
  remember();
  l.opacity = Number($('opacity').value) / 100;
  refreshEdit();
};
$('opacity').oninput = () => {
  $('opacityValue').textContent = $('opacity').value + '%';
};
function commitColorChange() {
  colorGesture = null;
  commit();
  renderLayers();
  renderTextures();
  drawGuide();
  applyTexture();
  syncTransform();
}
for (const [id, key, suffix] of [
  ['brightness', 'brightness', '%'],
  ['contrast', 'contrast', '%'],
  ['saturation', 'saturation', '%'],
  ['hue', 'hue', '°'],
]) {
  $(id).oninput = () => {
    const l = selectedLayer();
    if (!l || l.locked) {
      syncTransform();
      return;
    }
    if (colorGesture && (colorGesture.layer !== l || colorGesture.key !== key)) commitColorChange();
    const value = Number($(id).value),
      previous = normalizeColorAdjust(l.adjust);
    if (!Number.isFinite(value)) {
      syncTransform();
      return;
    }
    if (previous[key] === value) return;
    if (!colorGesture) {
      remember();
      colorGesture = { layer: l, key };
    }
    l.adjust = { ...previous, [key]: value };
    $(id + 'Value').textContent = value + suffix;
    renderComposite();
  };
  $(id).onchange = () => {
    const l = selectedLayer();
    if (!l || l.locked) {
      syncTransform();
      return;
    }
    const value = Number($(id).value),
      previous = normalizeColorAdjust(l.adjust);
    if (!Number.isFinite(value)) {
      syncTransform();
      return;
    }
    if (colorGesture?.layer === l) {
      commitColorChange();
      return;
    }
    if (previous[key] === value) {
      syncTransform();
      return;
    }
    remember();
    l.adjust = { ...previous, [key]: value };
    commitColorChange();
  };
}
$('resetColor').onclick = () => {
  const l = selectedLayer();
  if (!l || l.locked || !hasColorAdjust(l.adjust)) return;
  if (colorGesture) commitColorChange();
  remember();
  l.adjust = { ...DEFAULT_COLOR_ADJUST };
  refreshEdit();
};
$('layerName').onchange = () => {
  const l = selectedLayer(),
    name = $('layerName').value.trim();
  if (!l || !name) {
    syncTransform();
    return;
  }
  remember();
  l.name = name;
  refreshEdit();
};
$('duplicateLayer').onclick = () => {
  const l = selectedLayer();
  if (!l) return;
  remember();
  current.layers.splice(current.selected + 1, 0, {
    ...l,
    projectionId: undefined,
    name: l.name + ' copy',
    source: copyCanvas(l.source),
    adjust: { ...normalizeColorAdjust(l.adjust) },
  });
  current.selected++;
  refreshEdit();
};
for (const [id, delta] of [
  ['layerUp', 1],
  ['layerDown', -1],
])
  $(id).onclick = () => {
    if (!current) return;
    const i = current.selected,
      j = i + delta;
    if (i < 0 || j < 0 || j >= current.layers.length) return;
    remember();
    [current.layers[i], current.layers[j]] = [current.layers[j], current.layers[i]];
    current.selected = j;
    refreshEdit();
  };
function openYtdLayers(f) {
  if (!current) {
    files.push(f);
    selectFile(f);
    toast('YTD dibuka. Tambahkan ke desain lewat Tambah gambar / YTD.');
    return;
  }
  pendingYtd = { file: f, target: current };
  $('ytdChoices').replaceChildren();
  $('ytdChoiceError').textContent = '';
  f.resource.textures.forEach((t, i) => {
    const row = document.createElement('label');
    row.className = 'ytdchoice';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = i;
    input.checked = i === 0;
    const image = document.createElement('img');
    image.src = thumbnailURL(t);
    const text = document.createElement('span'),
      name = document.createElement('strong'),
      info = document.createElement('small');
    name.textContent = t.name;
    info.textContent = `${t.w} × ${t.h} · ${t.format}`;
    text.append(name, info);
    row.append(input, image, text);
    $('ytdChoices').append(row);
  });
  $('ytdLayerDialog').showModal();
}
$('confirmYtdLayers').onclick = () => {
  if (!pendingYtd) return;
  const indices = [...$('ytdChoices').querySelectorAll('input:checked')].map((e) =>
    Number(e.value),
  );
  if (!indices.length) {
    $('ytdChoiceError').textContent = 'Pilih sedikitnya satu tekstur.';
    return;
  }
  const { file, target } = pendingYtd;
  if (current !== target) {
    toast('Desain aktif berubah. Impor ulang YTD.');
    return;
  }
  files.push(file);
  for (const i of indices) addTextureLayer({ ...file.resource.textures[i], kind: 'YTD' });
  refreshFiles();
  pendingYtd = null;
  $('ytdLayerDialog').close();
};
$('cancelYtdLayers').onclick = () => {
  pendingYtd = null;
  $('ytdLayerDialog').close();
};
$('ytdLayerDialog').addEventListener('cancel', () => (pendingYtd = null));
async function removeFile(f) {
  if (
    (f.resource?.textures || f.textures || f.uvTextures || []).some(textureUnsaved) &&
    (await confirmDiscard('file', [{ name: f.name }])) !== 'discard'
  )
    return;
  const ownsCurrent = (f.resource?.textures || f.textures || f.uvTextures || []).includes(current);
  files.splice(files.indexOf(f), 1);
  if (displayedModel === f) {
    pedAttachments.clear();
    clearModel();
    displayedModel = null;
    modelFile = null;
    drawGuide();
    $('emptyModel').hidden = false;
    $('snapshot').disabled = true;
    $('modelTitle').textContent = 'Preview 3D';
    options($('drawable'), ['Belum ada model']);
    $('modelStats').textContent = 'Buka model untuk melihat preview 3D.';
  }
  if (ownsCurrent) {
    current = null;
    textures.splice(0);
    $('canvasStack').hidden = true;
    $('emptyTexture').hidden = false;
    $('textureTitle').textContent = 'Belum ada tekstur';
    $('dimensions').textContent = '2D';
    $('pngExport').disabled = $('ytdExport').disabled = true;
    renderTextures();
    renderLayers();
    applyTexture();
  }
  if (activeFile === f) activeFile = null;
  refreshFiles();
  toast('File dihapus dari workspace. File asli tetap ada di perangkatmu.');
}

function hideContext() {
  $('layerContext').hidden = true;
}
function showContext(e) {
  const l = selectedLayer();
  if (!l) return;
  finishGesture();
  const menu = $('layerContext');
  menu.replaceChildren();
  const heading = document.createElement('div');
  heading.className = 'contexttitle';
  heading.textContent = l.name;
  menu.append(heading);
  const actions = [
    ['Crop', () => setMode('crop'), l.locked],
    ['Pas kanvas', () => $('fitImage').click(), l.locked],
    ['Duplikat', () => $('duplicateLayer').click(), false, 'Ctrl D'],
    ['Bawa ke depan', () => $('layerUp').click(), current.selected === current.layers.length - 1],
    ['Kirim ke belakang', () => $('layerDown').click(), current.selected === 0],
    [
      l.visible ? 'Sembunyikan' : 'Tampilkan',
      () => {
        remember();
        l.visible = !l.visible;
        refreshEdit();
      },
      false,
    ],
    [
      l.locked ? 'Buka kunci' : 'Kunci',
      () => {
        remember();
        l.locked = !l.locked;
        cropRect = null;
        refreshEdit();
      },
      false,
    ],
    ['Hapus', () => deleteLayerAt(current.selected), l.locked, 'Del'],
  ];
  for (const [label, action, disabled, shortcut] of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
    b.disabled = !!disabled;
    b.className = label === 'Hapus' ? 'danger' : '';
    const text = document.createElement('span');
    text.textContent = label;
    b.append(text);
    if (shortcut) {
      const hint = document.createElement('small');
      hint.textContent = shortcut;
      b.append(hint);
    }
    b.onclick = () => {
      hideContext();
      action();
    };
    menu.append(b);
  }
  menu.hidden = false;
  menu.style.left =
    Math.max(8, Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top =
    Math.max(8, Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8)) + 'px';
  menu.querySelector('button:not(:disabled)')?.focus();
}
canvas.oncontextmenu = (e) => {
  e.preventDefault();
  if (!current) return;
  const p = point(e);
  for (let i = current.layers.length - 1; i >= 0; i--) {
    const l = current.layers[i],
      q = localPoint(l, p);
    if (l.visible && q.x >= 0 && q.x <= l.w && q.y >= 0 && q.y <= l.h) {
      current.selected = i;
      renderLayers();
      drawSelection();
      break;
    }
  }
  showContext(e);
};
document.addEventListener('pointerdown', (e) => {
  if (!$('layerContext').contains(e.target)) hideContext();
});
window.addEventListener('resize', hideContext);
window.addEventListener('scroll', hideContext, true);
$('layerContext').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideContext();
    canvas.focus();
    return;
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const buttons = [...$('layerContext').querySelectorAll('button:not(:disabled)')],
    i = buttons.indexOf(document.activeElement),
    n =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? buttons.length - 1
          : (i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
  buttons[n]?.focus();
});
document.addEventListener('keydown', (e) => {
  if (
    tools?.isActive() ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) ||
    e.target.isContentEditable ||
    document.querySelector('dialog[open]')
  )
    return;
  if (e.key === 'Escape') {
    hideContext();
    cropRect = null;
    setMode('move');
    syncTransform();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedLayer()) {
    e.preventDefault();
    $('duplicateLayer').click();
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayer()) {
    e.preventDefault();
    deleteLayerAt(current.selected);
  }
});

let tabSerial = 1;
const tabs = [{ id: 1, name: 'Workspace 1', state: null }];
let activeTab = tabs[0];
function renderTabs() {
  if (activeFile) activeTab.name = activeFile.name;
  const el = $('documentTabs');
  if (!el) return;
  el.replaceChildren();
  for (const tab of tabs) {
    const wrapper = document.createElement('div');
    wrapper.className = 'documenttab' + (tab === activeTab ? ' selected' : '');
    const b = document.createElement('button');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(tab === activeTab));
    b.tabIndex = tab === activeTab ? 0 : -1;
    b.textContent = tab.name;
    b.title = tab.name;
    b.onclick = () => switchTab(tab);
    b.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const i = tabs.indexOf(tab),
        next =
          e.key === 'Home'
            ? tabs[0]
            : e.key === 'End'
              ? tabs.at(-1)
              : tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      switchTab(next);
      $('documentTabs').querySelector('[aria-selected="true"]')?.focus();
    };
    const close = document.createElement('button');
    close.className = 'tabclose';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Tutup ' + tab.name);
    close.onclick = async () => {
      const state = tab === activeTab ? null : tab.state || { files: [] };
      const edits = workspaceTextures(state).filter(textureUnsaved);
      if (
        edits.length &&
        (await confirmDiscard(
          'tab',
          edits.map((t) => ({ name: t.name })),
        )) !== 'discard'
      )
        return;
      if (tab === activeTab) {
        if (tabs.length === 1) {
          createTab();
        } else switchTab(tabs[tabs.indexOf(tab) === 0 ? 1 : tabs.indexOf(tab) - 1]);
      }
      tabs.splice(tabs.indexOf(tab), 1);
      renderTabs();
    };
    wrapper.append(b, close);
    el.append(wrapper);
  }
}
function saveTab() {
  finishGesture();
  activeTab.name = activeFile?.name || activeTab.name;
  activeTab.state = {
    sceneStudio: sceneStudio?.captureSession(),
    files: [...files],
    textures: [...textures],
    current,
    activeFile,
    modelFile,
    displayedModel,
    drawableIndex,
    zoom,
    dirty,
    wire,
    uv: $('uvToggle').checked,
    apply: $('apply').checked,
  };
}
function resetWorkspace() {
  hideContext();
  gesture = null;
  cropRect = null;
  current = null;
  activeFile = null;
  modelFile = null;
  displayedModel = null;
  drawableIndex = 0;
  zoom = 1;
  dirty = false;
  files.splice(0);
  textures.splice(0);
  pedAttachments.clear();
  clearModel();
  sceneStudio?.resetSession();
  $('canvasStack').hidden = true;
  $('emptyTexture').hidden = false;
  $('emptyModel').hidden = false;
  $('textureTitle').textContent = 'Belum ada tekstur';
  $('modelTitle').textContent = 'Preview 3D';
  $('dimensions').textContent = '2D';
  $('pngExport').disabled = $('ytdExport').disabled = $('snapshot').disabled = true;
  $('editState').textContent = 'Tidak ada perubahan';
  $('modelStats').textContent = 'Putar: tarik mouse · Zoom: scroll';
  options($('drawable'), ['Belum ada model']);
  renderTextures();
  renderLayers();
  $('uvToggle').disabled = true;
  applyTexture();
  setMode('move');
}
function switchTab(tab) {
  if (tab === activeTab) return;
  saveTab();
  hideContext();
  pendingYtd = null;
  $('ytdLayerDialog').close();
  resetWorkspace();
  activeTab = tab;
  const state = tab.state;
  if (state) {
    files.push(...state.files);
    wire = state.wire;
    $('wire').classList.toggle('active', wire);
    pedAttachments.setWireframe(wire);
    $('uvToggle').checked = state.uv;
    $('apply').checked = state.apply;
    if (state.displayedModel) {
      selectFile(state.displayedModel);
      if (state.modelFile) {
        options(
          $('drawable'),
          state.modelFile.drawables.map((d) => d.name),
        );
        $('drawable').value = state.drawableIndex;
        showDrawable(state.drawableIndex);
      }
    }
    textures.splice(0, textures.length, ...state.textures);
    activeFile = state.activeFile;
    current = state.current;
    if (current) {
      const i = textures.indexOf(current);
      if (i >= 0) selectTexture(i);
      zoom = state.zoom;
      fitCanvas();
    }
    renderTextures();
    dirty = state.dirty;
    applyTexture();
  }
  if (state?.sceneStudio) sceneStudio?.restoreSession(state.sceneStudio);
  refreshFiles();
  renderTabs();
}
function createTab() {
  const tab = { id: ++tabSerial, name: 'Workspace ' + tabSerial, state: null };
  tabs.push(tab);
  switchTab(tab);
  toast('Tab baru siap. Buka file untuk mulai.');
}
$('newTab').onclick = createTab;
renderTabs();

let discardPending = null;
function unsavedItems() {
  finishGesture();
  return (sceneStudio?.unsavedItems() || []).concat(
    tabs
      .filter((tab) => tab !== activeTab && tab.state?.sceneStudio?.dirty)
      .map((tab) => ({ name: 'Scene Studio · scene belum disimpan', tab: tab.name }))
      .concat(
        tabs.flatMap((tab) =>
          workspaceTextures(tab === activeTab ? null : tab.state || { files: [] })
            .filter(textureUnsaved)
            .map((t) => ({ name: t.name, tab: tab.name })),
        ),
      ),
  );
}
function confirmDiscard(reason = 'close', items = unsavedItems()) {
  if (discardPending) return Promise.resolve('cancel');
  const dialog = $('unsavedDialog');
  dialog.dataset.mode = reason === 'update' && !items.length ? 'install' : 'unsaved';
  dialog.querySelector('.unsavedTip').hidden = !items.length;
  $('unsavedBack').textContent =
    reason === 'update' && !items.length ? 'Nanti saja' : 'Kembali ke editor';
  $('unsavedHeading').textContent =
    reason === 'logo'
      ? 'Ganti gambar logo?'
      : reason === 'update'
        ? 'Pasang update aplikasi?'
        : reason === 'tab'
          ? 'Tutup tab ini?'
          : reason === 'file'
            ? 'Hapus file dari workspace?'
            : reason === 'pack'
              ? 'Kosongkan clothing pack?'
              : reason === 'archive'
                ? 'Ganti arsip tanpa mengekspor?'
                : 'Tutup DITASHA Editor?';
  $('unsavedDescription').textContent = items.length
    ? 'Ada perubahan yang belum disimpan. Ekspor desain, clothing pack atau salinan arsip sebelum melanjutkan agar hasil editmu tetap tersimpan.'
    : 'Update akan diunduh dan diverifikasi. Setelah siap, aplikasi ditutup dan versi terbaru dibuka kembali.';
  $('unsavedList').replaceChildren();
  for (const item of items) {
    const row = document.createElement('li');
    row.textContent = item.name + (item.tab ? ' · ' + item.tab : '');
    $('unsavedList').append(row);
  }
  $('unsavedDiscard').textContent =
    reason === 'logo'
      ? 'Ganti tanpa mengekspor'
      : reason === 'update'
        ? 'Pasang & mulai ulang'
        : reason === 'tab'
          ? 'Tutup tanpa menyimpan'
          : reason === 'archive'
            ? 'Lanjut tanpa mengekspor'
            : reason === 'file' || reason === 'pack'
              ? 'Hapus tanpa menyimpan'
              : 'Tutup tanpa menyimpan';
  let resolve;
  discardPending = new Promise((r) => (resolve = r));
  const finish = (value) => {
    dialog.close();
    discardPending = null;
    resolve(value);
  };
  $('unsavedBack').onclick = () => finish('cancel');
  $('unsavedDiscard').onclick = () => finish('discard');
  dialog.oncancel = (e) => {
    e.preventDefault();
    finish('cancel');
  };
  dialog.showModal();
  return discardPending;
}
const tools = mountTools({
  download,
  toast,
  preview: loadFiles,
  confirmDiscard,
  onVehicleBuild: (mode) => nativeBuild?.open(mode),
  getSessionFiles: () => files.map(({ name, ext, size }) => ({ name, ext, size })),
  selectSessionFile: (index) => {
    if (files[index]) selectFile(files[index]);
  },
});
$('open').onclick = () => {
  tools.activate('editor');
  $('fileInput').click();
};
mountPhotoshoot({
  container: document.querySelector('.modeltools'),
  id: 'photoshoot',
  download,
  toast,
  getSource: () =>
    displayedModel && renderer
      ? {
          objects: [model, pedAttachments.group, stickers3d.group],
          camera,
          target: controls.target,
          name: displayedModel.name || 'Model & texture',
        }
      : null,
});
const expandButton = document.createElement('button');
expandButton.id = 'expand3d';
expandButton.textContent = 'Perbesar 3D';
expandButton.setAttribute('aria-expanded', 'false');
document.querySelector('.modeltools').append(expandButton);
const viewer = document.querySelector('.right');
viewer.insertBefore(document.querySelector('.modeltools'), viewport);
function expand3d(expanded) {
  viewer.classList.toggle('expanded-3d', expanded);
  expandButton.textContent = expanded ? 'Kembali · Esc' : 'Perbesar 3D';
  expandButton.setAttribute('aria-expanded', String(expanded));
  if (expanded) expandButton.focus();
}
expandButton.onclick = () => expand3d(!viewer.classList.contains('expanded-3d'));
document.addEventListener(
  'keydown',
  (e) => {
    if (
      e.key === 'Escape' &&
      viewer.classList.contains('expanded-3d') &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      expand3d(false);
    }
  },
  true,
);
const editModes = document.createElement('div');
editModes.className = 'texture-edit-modes';
editModes.setAttribute('role', 'group');
editModes.setAttribute('aria-label', 'Mode edit tekstur');
editModes.innerHTML =
  '<button id="editTexture2d" aria-pressed="true" class="active">Edit 2D</button><button id="editTexture3d" aria-pressed="false">Edit 3D</button>';
document.querySelector('.documentbar').append(editModes);
document.querySelector('main').prepend(document.querySelector('.documentbar'));
function textureEditMode(value) {
  expand3d(false);
  document.querySelector('main').classList.toggle('texture-mode-3d', value === '3d');
  for (const key of ['2d', '3d']) {
    $('editTexture' + key).classList.toggle('active', key === value);
    $('editTexture' + key).setAttribute('aria-pressed', String(key === value));
  }
  if (value === '3d') document.querySelector('.stickers-3d').open = true;
  setTimeout(() => {
    fitCanvas();
    renderer?.render(scene, camera);
  }, 20);
}
$('editTexture2d').onclick = () => textureEditMode('2d');
$('editTexture3d').onclick = () => textureEditMode('3d');
window.ditashaWorkspace = {
  unsavedItems: () => [
    ...unsavedItems(),
    ...tools.unsavedItems(),
    ...(livery?.unsavedItems() || []),
    ...(nativeBuild?.unsavedItems() || []),
  ],
  confirmDiscard: (reason) =>
    confirmDiscard(reason, [
      ...unsavedItems(),
      ...tools.unsavedItems(),
      ...(livery?.unsavedItems() || []),
      ...(nativeBuild?.unsavedItems() || []),
    ]),
};
$('donate').addEventListener('click', async (e) => {
  if (!window.ditashaDesktop?.openDonation) return;
  e.preventDefault();
  try {
    await window.ditashaDesktop.openDonation();
  } catch {
    toast('Saweria tidak dapat dibuka. Coba kembali atau buka saweria.co/itsaminarii di browser.');
  }
});
livery = mountLivery({
  toolbar: document.querySelector('.modeltools'),
  download,
  toast,
  applyLayer: applyArtwork,
  getTarget: (binding) => {
    if (!current || current.isUV) return null;
    const base = document.createElement('canvas');
    base.width = current.w;
    base.height = current.h;
    if (current.layers?.length)
      drawLayers(
        base.getContext('2d'),
        current.layers.filter((l) => binding?.texture !== current || l.projectionId !== binding.id),
        current.w,
        current.h,
      );
    else base.getContext('2d').drawImage(canvas, 0, 0);
    return { identity: current, w: current.w, h: current.h, name: current.name, canvas: base };
  },
});
// All editing and viewing actions share a stable toolbar in both 2D and 3D.
const commandbar = document.createElement('section');
commandbar.className = 'editor-commandbar';
commandbar.setAttribute('aria-label', 'Alat tekstur dan model');
const toolbar = document.querySelector('.toolbar');
commandbar.append(
  toolbar,
  document.querySelector('.modeltools'),
  document.querySelector('.canvasoptions'),
);
document.querySelector('main').insertBefore(commandbar, document.querySelector('main').children[1]);
const extraTools = document.createElement('div');
extraTools.className = 'editor-layer-actions';
extraTools.innerHTML =
  '<button id="eyedropper" title="Ambil warna (I)" aria-label="Ambil warna (I)">Ambil warna</button><button id="fillLayer" title="Isi warna layer terpilih" aria-label="Isi warna layer terpilih">Isi warna</button><button id="centerLayer" title="Tengahkan layer" aria-label="Tengahkan layer">Tengah</button><button data-editor-action="fitImage" title="Pas layer ke kanvas" aria-label="Pas layer ke kanvas">Pas kanvas</button><button data-editor-action="rotateLeft" title="Putar kiri" aria-label="Putar kiri">Putar kiri</button><button data-editor-action="rotateRight" title="Putar kanan" aria-label="Putar kanan">Putar kanan</button><button data-editor-action="mirrorX" title="Cermin horizontal" aria-label="Cermin horizontal">Cermin</button><button data-editor-action="duplicateLayer" title="Duplikat layer (Ctrl D)" aria-label="Duplikat layer (Ctrl D)">Duplikat</button>';
toolbar.querySelector('.spacer').before(extraTools);
extraTools
  .querySelectorAll('[data-editor-action]')
  .forEach((b) => (b.onclick = () => $(b.dataset.editorAction).click()));
$('eyedropper').onclick = () => setMode('eyedropper');
canvas.addEventListener(
  'pointerdown',
  (event) => {
    if (mode !== 'eyedropper' || !current || event.button !== 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const sample = document.createElement('canvas');
    sample.width = current.w;
    sample.height = current.h;
    drawLayers(sample.getContext('2d'), current.layers, current.w, current.h);
    const p = point(event);
    const rgba = sample
      .getContext('2d')
      .getImageData(
        Math.max(0, Math.min(current.w - 1, Math.floor(p.x))),
        Math.max(0, Math.min(current.h - 1, Math.floor(p.y))),
        1,
        1,
      ).data;
    $('color').value =
      '#' +
      [...rgba]
        .slice(0, 3)
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('');
    toast('Warna dipilih: ' + $('color').value);
  },
  true,
);
$('fillLayer').onclick = () => {
  const layer = selectedLayer();
  if (!layer || layer.locked) return toast('Pilih layer yang tidak terkunci.');
  remember();
  layer.source = copyCanvas(layer.source);
  const ctx = layer.source.getContext('2d');
  ctx.fillStyle = $('color').value;
  ctx.fillRect(0, 0, layer.source.width, layer.source.height);
  refreshEdit();
};
$('centerLayer').onclick = () => {
  const layer = selectedLayer();
  if (!layer || layer.locked) return toast('Pilih layer yang tidak terkunci.');
  remember();
  layer.x = (current.w - layer.w) / 2;
  layer.y = (current.h - layer.h) / 2;
  syncTransform();
  refreshEdit();
};
document.addEventListener('keydown', (event) => {
  if (
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    (event.target instanceof Element &&
      event.target.closest('input,select,textarea,[contenteditable=true]')) ||
    tools.isActive() ||
    document.querySelector('dialog[open]')
  )
    return;
  const action = { v: 'move', b: 'brush', e: 'eraser', i: 'eyedropper', c: 'crop' }[
    event.key.toLowerCase()
  ];
  if (action) {
    event.preventDefault();
    $(action).click();
  }
});
sceneStudio = mountSceneStudio({
  container: document.querySelector('.inspector'),
  viewport,
  prefix: 'ssEditor',
  scene,
  camera,
  getRenderer: () => renderer,
  getControls: () => controls,
  getObjects: () => {
    const objects = [];
    model.traverse((o) => {
      if (o.isMesh) objects.push({ key: 'mesh:' + objects.length, object: o, label: o.name });
    });
    return objects;
  },
  download,
  toast,
});
canvasStudio = mountCanvasStudio({
  container: sidebarInspector,
  getTexture: () => current,
  remember,
  refresh: refreshEdit,
  setMode,
  download,
  markSaved,
  toast,
  onOpen: async (project) => {
    const flattened = document.createElement('canvas');
    flattened.width = project.w;
    flattened.height = project.h;
    drawLayers(flattened.getContext('2d'), project.layers, project.w, project.h);
    const blob = await new Promise((resolve) => flattened.toBlob(resolve, 'image/png'));
    if (!blob) throw Error('Proyek tidak dapat dirender.');
    tools.activate('editor');
    createTab();
    await loadFiles([
      new File([blob], project.name.replace(/\.[^.]+$/, '') + '.png', { type: 'image/png' }),
    ]);
    current.layers = project.layers;
    current.selected = project.layers.length - 1;
    current.history = [];
    current.future = [];
    refreshEdit();
    markSaved(current, current.revision || 0);
  },
});
nativeBuild = mountNativeBuild({
  getVehicleSource: tools.getVehicleSource,
  download,
  toast,
  activate: tools.activate,
  attach: tools.attachNative,
  confirmDiscard,
});
mountPerformance();
mountMinimalUi();
mountWorkspaceShell({ toast });
mountAssetWorkshopUi();
mountWorkspacePolish();
mountEditorialButtons();
mountCharacterMaker();
mountClothingCatalog({
  openPreview: async (modelFiles) => {
    tools.activate('editor');
    await loadFiles(modelFiles);
  },
});
let canvasFitFrame;
new ResizeObserver(() => {
  cancelAnimationFrame(canvasFitFrame);
  canvasFitFrame = requestAnimationFrame(fitCanvas);
}).observe($('canvasarea'));
window.ditashaDesktop?.ready?.();
