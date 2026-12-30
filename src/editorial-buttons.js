import { ICON_CODES } from './ui-icons.js';

// Progressive enhancement for the Editorial button system (ui/editorial-buttons.css).
// Wraps visible labels in roll spans (textContent untouched, duplicate via CSS ::after),
// swaps static arrow icons for stacked arrow-swap pairs and adds the trailing CTA chip.
// Every pass checks its own structure first so dynamic innerHTML refreshes re-enhance safely.

const SELECTOR = [
  '[data-home="import"]',
  '[data-home="resume"]',
  '.home-suite-card .creative-banner-cta',
  '.home-workspace-card .home-card-arrow',
  '.home-launch-strip button',
  '.home-preview-footer > button',
  '.home-session-empty > button',
].join(',');

const glyph = (name) =>
  String.fromCodePoint(parseInt(ICON_CODES[name] || ICON_CODES['arrow-right'], 16));

function icon(name) {
  const node = document.createElement('i');
  node.className = 'di-icon';
  node.setAttribute('aria-hidden', 'true');
  node.dataset.icon = name;
  node.dataset.glyph = glyph(name);
  return node;
}

function labelOf(element) {
  return element.textContent.replace(/\s+/g, ' ').trim();
}

function makeRoll(text) {
  const host = document.createElement('span');
  host.className = 'roll-host';
  const roll = document.createElement('span');
  roll.className = 'roll';
  roll.dataset.roll = text;
  roll.textContent = text;
  host.append(roll);
  return host;
}

function makeSwap(diagonal = false) {
  const swap = document.createElement('span');
  swap.className = 'arrow-swap' + (diagonal ? ' is-diagonal' : '');
  swap.setAttribute('aria-hidden', 'true');
  swap.append(icon('arrow-right'), icon('arrow-right'));
  return swap;
}

function makeChip() {
  const chip = document.createElement('span');
  chip.className = 'cta-chip';
  chip.setAttribute('aria-hidden', 'true');
  chip.append(makeSwap(true));
  return chip;
}

function enhanceHeroPrimary(button) {
  if (button.querySelector(':scope > .cta-chip')) return;
  const label = button.querySelector(':scope > span:not(.cta-chip):not(.roll-host)');
  const text = labelOf(label || button);
  if (!text) return;
  const roll = makeRoll(text);
  if (label) label.replaceWith(roll);
  else button.prepend(roll);
  button.querySelectorAll(':scope > .di-icon, :scope > svg').forEach((node) => node.remove());
  button.classList.add('is-chip-cta');
  button.append(makeChip());
}

function enhanceLinkButton(button) {
  if (button.querySelector(':scope > .roll-host')) return;
  const text = labelOf(button);
  if (!text) return;
  button.replaceChildren(makeRoll(text), makeSwap(false));
  button.classList.add('draw-link');
}

function enhanceCardCta(cta) {
  if (cta.querySelector(':scope > .arrow-swap')) return;
  const text = labelOf(cta);
  if (!text) return;
  cta.replaceChildren(makeRoll(text), makeSwap(false));
  cta.classList.add('draw-link');
}

function enhanceCardArrow(arrow) {
  if (arrow.querySelector(':scope > .arrow-swap')) return;
  arrow.replaceChildren(makeSwap(true));
}

function enhanceLaunchButton(button) {
  if (button.querySelector(':scope > .roll-host')) return;
  const text = labelOf(button);
  if (!text) return;
  const roll = makeRoll(text);
  [...button.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) node.remove();
  });
  const lead = button.querySelector(':scope > .di-icon, :scope > svg');
  if (lead) lead.after(roll);
  else button.prepend(roll);
  button.classList.add('draw-link');
}

function enhanceArrowButton(button) {
  if (button.querySelector(':scope > .arrow-swap')) return;
  button.replaceChildren(makeSwap(false));
}

const ENHANCERS = [
  ['[data-home="import"]', enhanceHeroPrimary],
  ['[data-home="resume"]', enhanceLinkButton],
  ['.home-session-empty > button', enhanceLinkButton],
  ['.home-suite-card .creative-banner-cta', enhanceCardCta],
  ['.home-workspace-card .home-card-arrow', enhanceCardArrow],
  ['.home-launch-strip button', enhanceLaunchButton],
  ['.home-preview-footer > button', enhanceArrowButton],
];

function enhanceWithin(root) {
  for (const [selector, enhance] of ENHANCERS) {
    if (root instanceof Element && root.matches(selector)) enhance(root);
    root.querySelectorAll?.(selector).forEach(enhance);
  }
}

function isCandidate(node) {
  return (
    node.nodeType === Node.ELEMENT_NODE &&
    (node.matches(SELECTOR) || !!node.querySelector(SELECTOR))
  );
}

export function mountEditorialButtons() {
  if (globalThis.__ditashaEditorialButtons) return;
  globalThis.__ditashaEditorialButtons = true;

  // Re-enhance nodes inserted later (Home session refresh, rebuilt empty state).
  // Every target lives inside the Home view, so observe that subtree only.
  const homeRoot = document.querySelector('.home-workspace') || document.body;
  let scheduled = false;
  const pending = new Set();
  const flush = () => {
    scheduled = false;
    for (const root of pending) enhanceWithin(root);
    pending.clear();
  };
  const queue = (root) => {
    if (!root) return;
    pending.add(root);
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(flush);
  };
  new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target instanceof Element ? record.target : null;
      if (target?.matches('[data-home="resume"]')) queue(target);
      for (const node of record.addedNodes) {
        if (isCandidate(node)) queue(node);
      }
    }
  }).observe(homeRoot, { childList: true, subtree: true });

  // Pointer spotlight on Home cards (fivemstudio .spot): rAF-throttled CSS variables.
  let spotCard = null;
  let spotEvent = null;
  let spotFrame = 0;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const paintSpot = () => {
    spotFrame = 0;
    if (!spotCard || !spotEvent) return;
    const rect = spotCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const clamp = (value) => Math.min(100, Math.max(0, value));
    const x = clamp(((spotEvent.clientX - rect.left) / rect.width) * 100);
    const y = clamp(((spotEvent.clientY - rect.top) / rect.height) * 100);
    spotCard.style.setProperty('--mx', x.toFixed(1) + '%');
    spotCard.style.setProperty('--my', y.toFixed(1) + '%');
  };
  homeRoot.addEventListener(
    'pointermove',
    (event) => {
      if (reduceMotion.matches || document.body.dataset.motion === 'reduced') return;
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest('.home-suite-card, .home-workspace-card');
      if (!card) return;
      spotCard = card;
      spotEvent = event;
      if (!spotFrame) spotFrame = requestAnimationFrame(paintSpot);
    },
    { passive: true },
  );

  enhanceWithin(document);
}
